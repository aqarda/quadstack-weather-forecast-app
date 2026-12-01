/** The weather icons in assets/weather (Ionicons outline, MIT). These are the same icons on our Figma Foundations page. */
export type WeatherIconName =
  "sunny" | "moon" | "partly-sunny" | "cloudy" | "rainy" | "snow" | "thunderstorm" | "water";

export type WeatherCondition = {
  /** Written in Title Case to match our Figma mockups, for example "Partly Cloudy". */
  label: string;
  icon: WeatherIconName;
};

type Entry = {
  day: WeatherCondition;
  /** Only clear skies change at night (they show the moon). Everything else looks the same day or night. */
  night?: WeatherCondition;
};

const clear = (day: string, night: string): Entry => ({
  day: { label: day, icon: "sunny" },
  night: { label: night, icon: "moon" },
});
const same = (label: string, icon: WeatherIconName): Entry => ({ day: { label, icon } });

/**
 * Open Meteo gives us the weather as a WMO weather code number instead of words.
 * This list turns each code into a label and an icon.
 * The full list of codes is under "Weather variable documentation" on open-meteo.com.
 */
const conditions: Record<number, Entry> = {
  0: clear("Sunny", "Clear"),
  1: clear("Mostly Sunny", "Mostly Clear"),
  2: {
    day: { label: "Partly Cloudy", icon: "partly-sunny" },
    // We don't have a cloud and moon icon in Foundations, and showing the sun at night would look wrong, so we use the cloud.
    night: { label: "Partly Cloudy", icon: "cloudy" },
  },
  3: same("Cloudy", "cloudy"),
  45: same("Fog", "cloudy"),
  48: same("Freezing Fog", "cloudy"),
  51: same("Light Drizzle", "rainy"),
  53: same("Drizzle", "rainy"),
  55: same("Heavy Drizzle", "rainy"),
  56: same("Freezing Drizzle", "rainy"),
  57: same("Freezing Drizzle", "rainy"),
  61: same("Light Rain", "rainy"),
  63: same("Rain", "rainy"),
  65: same("Heavy Rain", "rainy"),
  66: same("Freezing Rain", "rainy"),
  67: same("Freezing Rain", "rainy"),
  71: same("Light Snow", "snow"),
  73: same("Snow", "snow"),
  75: same("Heavy Snow", "snow"),
  77: same("Snow Grains", "snow"),
  80: same("Light Showers", "rainy"),
  81: same("Showers", "rainy"),
  82: same("Heavy Showers", "rainy"),
  85: same("Snow Showers", "snow"),
  86: same("Heavy Snow Showers", "snow"),
  95: same("Thunderstorm", "thunderstorm"),
  96: same("Thunderstorm with Hail", "thunderstorm"),
  99: same("Thunderstorm with Hail", "thunderstorm"),
};

// Just in case Open Meteo sends a code we dont have in the list.
const unknown: WeatherCondition = { label: "Unknown", icon: "cloudy" };

/**
 * Gives back the label and icon for a weather code.
 * Pass isDay = false for night hours so clear skies show the moon. The 7 day rows always use the day icon.
 */
export function weatherCondition(code: number, isDay = true): WeatherCondition {
  const entry = conditions[code];
  if (!entry) return unknown;
  return !isDay && entry.night ? entry.night : entry.day;
}
