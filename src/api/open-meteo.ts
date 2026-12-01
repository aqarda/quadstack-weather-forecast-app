import type { City } from "@/state/selected-city";
import type { TemperatureUnit } from "@/state/temperature-unit";

/**
 * We get our weather from the Open Meteo Forecast API. It's free for non-commercial use
 * and doesn't need an API key, so we just call it with fetch.
 * Their license needs credit, so we show "Weather data by Open-Meteo.com" wherever weather data is shown.
 * Docs: https://open-meteo.com/en/docs
 */
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const TIMEOUT_MS = 15_000;

export type CurrentWeather = {
  /** The citys local time. */
  time: string;
  temperature: number;
  feelsLike: number;
  /** Humidity as a percent (0 to 100). */
  humidity: number;
  /** Wind speed in km/h. */
  windSpeed: number;
  /** The direction the wind is coming from in degrees (0 is north). */
  windDirection: number;
  weatherCode: number;
  isDay: boolean;
};

export type HourlyForecast = {
  /** The city's local time. The first hour is the current hour. */
  time: string;
  temperature: number;
  weatherCode: number;
  isDay: boolean;
};

export type DailyForecast = {
  /** The city's local date. The first day is today. */
  date: string;
  max: number;
  min: number;
  weatherCode: number;
};

export type Forecast = {
  unit: TemperatureUnit;
  current: CurrentWeather;
  /** The next 24 hours, starting from the current hour. */
  hourly: HourlyForecast[];
  /** The 7 day forecast, starting from today. */
  daily: DailyForecast[];
};

/**
 * We use this error to tell Home why the forecast didnt load, so it can show the right Figma screen.
 * "offline" shows no internet and "unavailable" shows weather unavailable.
 */
export class ForecastError extends Error {
  constructor(
    readonly kind: "offline" | "unavailable",
    message: string,
  ) {
    super(message);
    this.name = "ForecastError";
  }
}

/** What the Open-Meteo JSON looks like for the fields we ask for in forecastUrl. */
type ApiResponse = {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    weather_code: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
  };
};

/** Builds the request URL. We only ask for the fields the Home screen mockup actually shows. */
export function forecastUrl(city: City, unit: TemperatureUnit) {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: [
      "temperature_2m",
      "apparent_temperature",
      "relative_humidity_2m",
      "wind_speed_10m",
      "wind_direction_10m",
      "weather_code",
      "is_day",
    ].join(","),
    hourly: ["temperature_2m", "weather_code", "is_day"].join(","),
    daily: ["temperature_2m_max", "temperature_2m_min", "weather_code"].join(","),
    forecast_hours: "24",
    forecast_days: "7",
    // This makes the times come back in the cityss time zone instead of the phones.
    timezone: "auto",
    temperature_unit: unit,
    // Our Figma mockups show wind in km/h.
    wind_speed_unit: "kmh",
  });
  return `${FORECAST_URL}?${params}`;
}

/**
 * Gets the current weather, the next 24 hours and the 7 day forecast for a city.
 * If something goes wrong it throws a ForecastError so Home knows what to show.
 */
export async function fetchForecast(
  city: City,
  unit: TemperatureUnit,
  signal?: AbortSignal,
): Promise<Forecast> {
  // We use one controller for both cancelling and the timeout, because
  // AbortSignal.any and AbortSignal.timeout dont work on every React Native engine.
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, TIMEOUT_MS);
  const cancel = () => controller.abort();
  signal?.addEventListener("abort", cancel);

  let response: Response;
  try {
    response = await fetch(forecastUrl(city, unit), { signal: controller.signal });
  } catch (error) {
    // The request was cancelled on purpose (the city changed or the screen closed), so it isnt a real error.
    if (signal?.aborted) throw error;
    if (timedOut) throw new ForecastError("unavailable", "The weather service took too long.");
    // fetch only fails like this when the phone has no connection.
    throw new ForecastError("offline", "No internet connection.");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }

  if (!response.ok) {
    throw new ForecastError("unavailable", `Weather service error ${response.status}.`);
  }

  let json: ApiResponse;
  try {
    json = await response.json();
  } catch {
    throw new ForecastError("unavailable", "The weather service sent an unreadable reply.");
  }
  if (!json.current || !json.hourly || !json.daily) {
    throw new ForecastError("unavailable", "The weather service sent an incomplete reply.");
  }

  return toForecast(json, unit);
}

/** Turns Open Meteos lists into easier objects with clearer names for our screens. */
function toForecast({ current, hourly, daily }: ApiResponse, unit: TemperatureUnit): Forecast {
  return {
    unit,
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      windDirection: current.wind_direction_10m,
      weatherCode: current.weather_code,
      isDay: current.is_day === 1,
    },
    hourly: hourly.time.map((time, i) => ({
      time,
      temperature: hourly.temperature_2m[i],
      weatherCode: hourly.weather_code[i],
      isDay: hourly.is_day[i] === 1,
    })),
    daily: daily.time.map((date, i) => ({
      date,
      max: daily.temperature_2m_max[i],
      min: daily.temperature_2m_min[i],
      weatherCode: daily.weather_code[i],
    })),
  };
}
