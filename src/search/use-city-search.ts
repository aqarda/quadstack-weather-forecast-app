import { useEffect, useState } from "react";

import { CitySearchError, searchCities, type CityResult } from "@/api/geocoding";

export type CitySearchState =
  | { status: "loading" }
  | { status: "success"; results: CityResult[] }
  | { status: "error"; error: CitySearchError };

type Result = {
  key: string;
  results?: CityResult[];
  error?: CitySearchError;
};

export function useCitySearch(name: string): CitySearchState & { retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const key = `${name.trim().toLowerCase()}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    searchCities(name, controller.signal)
      .then((results) => setResult({ key, results }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return; // A newer search replaced this one.
        setResult({
          key,
          error:
            error instanceof CitySearchError
              ? error
              : new CitySearchError("unavailable", "Something went wrong searching for cities."),
        });
      });
    return () => controller.abort();
  }, [key, name]);

  const retry = () => setAttempt((n) => n + 1);

  if (!result || result.key !== key) return { status: "loading", retry };
  if (result.results) return { status: "success", results: result.results, retry };
  return { status: "error", error: result.error!, retry };
}
