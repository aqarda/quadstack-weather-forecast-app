import { useEffect, useState } from "react";

import { fetchForecast, ForecastError, type Forecast } from "@/api/open-meteo";
import { useSelectedCity, type City } from "@/state/selected-city";
import { useTemperatureUnit } from "@/state/temperature-unit";

export type ForecastState =
  | { status: "loading" }
  | { status: "success"; forecast: Forecast; refreshing: boolean }
  | { status: "error"; error: ForecastError };

type Result = {
  key: string;
  attempt: number;
} & ({ forecast: Forecast } | { error: ForecastError });

// Home follows the selected city. A saved row requests its own city's forecast.
export function useForecast() {
  const { city } = useSelectedCity();
  return useCityForecast(city);
}

export function useCityForecast(
  city: City,
): ForecastState & { refresh: () => void } {
  const { unit } = useTemperatureUnit();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  const { name, country, latitude, longitude } = city;
  const key = `${latitude},${longitude},${unit}`;

  useEffect(() => {
    const controller = new AbortController();
    const location = { name, country, latitude, longitude };

    fetchForecast(location, unit, controller.signal)
      .then((forecast) => {
        if (!controller.signal.aborted) {
          setResult({ key, attempt, forecast });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        setResult({
          key,
          attempt,
          error:
            error instanceof ForecastError
              ? error
              : new ForecastError(
                  "unavailable",
                  "Something went wrong loading the weather.",
                ),
        });
      });

    return () => controller.abort();
  }, [attempt, key, name, country, latitude, longitude, unit]);

  const refresh = () => setAttempt((n) => n + 1);

  if (!result || result.key !== key) {
    return { status: "loading", refresh };
  }

  const stale = result.attempt !== attempt;

  if ("forecast" in result) {
    return {
      status: "success",
      forecast: result.forecast,
      refreshing: stale,
      refresh,
    };
  }

  if (stale) return { status: "loading", refresh };

  return { status: "error", error: result.error, refresh };
}
