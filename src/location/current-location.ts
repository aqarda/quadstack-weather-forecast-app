import * as Location from "expo-location";
import type { City } from "@/state/selected-city";
const GPS_TIMEOUT_MS = 10_000;
const LAST_KNOWN_MAX_AGE_MS = 15 * 60 * 1000;

export type LocateResult =
  | { status: "found"; city: City }
  | { status: "denied"; canAskAgain: boolean }
  | { status: "failed" };

export async function locateCurrentCity({
  askPermission,
}: {
  askPermission: boolean;
}): Promise<LocateResult> {
  try {
    let permission = await Location.getForegroundPermissionsAsync();
    if (!permission.granted && askPermission && permission.canAskAgain) {
      permission = await Location.requestForegroundPermissionsAsync();
    }
    if (!permission.granted) return { status: "denied", canAskAgain: permission.canAskAgain };

    const position = await getPosition();
    if (!position) return { status: "failed" };

    const { latitude, longitude } = position.coords;
    return { status: "found", city: await nameThePlace(latitude, longitude) };
  } catch {
    return { status: "failed" };
  }
}

/** A recent saved position is instant, so we try that before asking the GPS for a new one. */
async function getPosition(): Promise<Location.LocationObject | null> {
  const recent = await Location.getLastKnownPositionAsync({ maxAge: LAST_KNOWN_MAX_AGE_MS });
  if (recent) return recent;

  return withTimeout(
    Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
      // If location is switched off, Android asks the user to turn it on.
      mayShowUserSettingsDialog: true,
    }),
    GPS_TIMEOUT_MS,
  );
}
async function nameThePlace(latitude: number, longitude: number): Promise<City> {
  const fallback: City = {
    name: "Current Location",
    country: "",
    latitude,
    longitude,
    isCurrentLocation: true,
  };
  try {
    const [address] = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (!address) return fallback;
    return {
      name:
        address.city ?? address.subregion ?? address.district ?? address.region ?? fallback.name,
      region: address.region ?? undefined,
      country: address.country ?? "",
      latitude,
      longitude,
      isCurrentLocation: true,
    };
  } catch {
    return fallback;
  }
}
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    promise
      .then(resolve)
      .catch(() => resolve(null))
      .finally(() => clearTimeout(timer));
  });
}
