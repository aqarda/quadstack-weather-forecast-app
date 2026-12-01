import type { City } from "@/state/selected-city";

/**
 * We find cities with the Open-Meteo Geocoding API. Like the forecast API it's free for
 * non-commercial use and doesn't need a key, so we call it with fetch.
 * https://open-meteo.com/en/docs/geocoding-api
 */
const SEARCH_URL = "https://geocoding-api.open-meteo.com/v1/search";
const TIMEOUT_MS = 15_000;
const MAX_RESULTS = 10;

/**
 * Open-Meteo returns nothing for 1 letter and only exact matches for 2,
 * so the search screen asks for at least 2 letters.
 */
export const MIN_SEARCH_LENGTH = 2;
export type CityResult = City & { id: number };
export class CitySearchError extends Error {
  constructor(
    readonly kind: "offline" | "unavailable",
    message: string,
  ) {
    super(message);
    this.name = "CitySearchError";
  }
}
/** The fields we use from each result. Open-Meteo leaves out fields it doesn't have. */
type ApiResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
};

/** When nothing matches, Open-Meteo leaves out results instead of sending an empty list. */
type ApiResponse = { results?: ApiResult[] };

export function searchUrl(name: string) {
  const params = new URLSearchParams({
    name: name.trim(),
    count: String(MAX_RESULTS),
    language: "en",
    format: "json",
  });
  return `${SEARCH_URL}?${params}`;
}

/**
 * Finds cities that match what the user typed, with region and country so they can
 * tell apart the difference. Throws a CitySearchError when it can't search.
 */
export async function searchCities(name: string, signal?: AbortSignal): Promise<CityResult[]> {
  // One controller for both cancelling and the timeout, same as the forecast request.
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
    response = await fetch(searchUrl(name), { signal: controller.signal });
  } catch (error) {
    // Cancelled on purpose (the user left the screen or searched again), so it isn't a real error.
    if (signal?.aborted) throw error;
    if (timedOut) throw new CitySearchError("unavailable", "The city search took too long.");
    throw new CitySearchError("offline", "No internet connection.");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }

  if (!response.ok) {
    throw new CitySearchError("unavailable", `City search error ${response.status}.`);
  }

  let json: ApiResponse;
  try {
    json = await response.json();
  } catch {
    throw new CitySearchError("unavailable", "The city search sent an unreadable reply.");
  }

  return removeDuplicates((json.results ?? []).map(toCityResult));
}

function toCityResult(result: ApiResult): CityResult {
  return {
    id: result.id,
    name: result.name,
    region: result.admin1,
    country: result.country ?? "",
    latitude: result.latitude,
    longitude: result.longitude,
  };
}

function removeDuplicates(cities: CityResult[]) {
  const seen = new Set<string>();
  return cities.filter((city) => {
    const label = `${city.name}|${city.region ?? ""}|${city.country}`;
    if (seen.has(label)) return false;
    seen.add(label);
    return true;
  });
}
