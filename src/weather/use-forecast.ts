import { useEffect, useState } from "react";

import { fetchForecast, ForecastError, type Forecast } from "@/api/open-meteo";
import { useSelectedCity } from "@/state/selected-city";
import { useTemperatureUnit } from "@/state/temperature-unit";

export type ForecastState =
  /** Shown on the first load or after the city or unit changes */
  | { status: "loading" }
  | {
      status: "success";
      forecast: Forecast;
      /** keep the old forecast on screen until the new one comes in. */
      refreshing: boolean;
    }
  /** error tells Home to show no internet or weather unavailable. */
  | { status: "error"; error: ForecastError };

type Result = {
  /** Which city, unit and try this result belongs to, so we never show an old citys weather. */
  key: string;
  attempt: number;
  forecast?: Forecast;
  error?: ForecastError;
};

/**
 * uses hook to get forecast for the selected city in the users C or F setting.
 * It loads again by itself when city or unit changes.
 * Call refresh() for pull to refresh or the "Try again" button.
 */
export function useForecast(): ForecastState & { refresh: () => void } {
  const { city } = useSelectedCity();
  const { unit } = useTemperatureUnit();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  const { latitude, longitude } = city;
  const key = `${latitude},${longitude},${unit}`;

  useEffect(() => {
    const controller = new AbortController();
    fetchForecast(city, unit, controller.signal)
      .then((forecast) => setResult({ key, attempt, forecast }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return; // A newer request replaced this one, so its ignored.
        setResult({
          key,
          attempt,
          error:
            error instanceof ForecastError
              ? error
              : new ForecastError("unavailable", "Something went wrong loading the weather."),
        });
      });
    return () => controller.abort();
    // Only coordinates, unit and retries change the request so we dont reload when only the city object changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latitude, longitude, unit, attempt]);

  const refresh = () => setAttempt((n) => n + 1);

  // don't have weather for this city and unit yet.
  if (!result || result.key !== key) return { status: "loading", refresh };

  const stale = result.attempt !== attempt;
  if (result.forecast) {
    return { status: "success", forecast: result.forecast, refreshing: stale, refresh };
  }
  // When user taps "Try again" after an error, we show the loading screen again.
  if (stale) return { status: "loading", refresh };
  return { status: "error", error: result.error!, refresh };
}
