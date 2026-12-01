import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { locateCurrentCity } from "@/location/current-location";

/** city as returned by the Open Meteo API. */
export type City = {
  name: string;
  region?: string; //
  country: string;
  latitude: number;
  longitude: number;
  /** True when this city came from GPS, so Home shows "Current Location". */
  isCurrentLocation?: boolean;
};

/** The city we start with until we know which city to show when the app opens. */
export const DEFAULT_CITY: City = {
  name: "Calgary",
  region: "Alberta",
  country: "Canada",
  latitude: 51.05011,
  longitude: -114.08529,
};

export type StartupStatus = "loading" | "ready" | "choose-city";

type SelectedCityContextValue = {
  city: City;
  setCity: (city: City) => void;
  startup: StartupStatus;
  setFallbackCity: (city: City | null) => void;
};

const SelectedCityContext = createContext<SelectedCityContextValue | null>(null);

const STORAGE_KEY = "skycast.selectedCity";

export function SelectedCityProvider({ children }: { children: ReactNode }) {
  const [city, setCityState] = useState<City>(DEFAULT_CITY);
  const [startup, setStartupState] = useState<StartupStatus>("loading");
  const version = useRef(0);
  const startupRef = useRef<StartupStatus>("loading");
  const fallbackRef = useRef<City | null>(null);

  const setStartup = useCallback((next: StartupStatus) => {
    startupRef.current = next;
    setStartupState(next);
  }, []);

  const setCity = useCallback(
    (next: City) => {
      version.current += 1;
      setCityState(next);
      setStartup("ready");
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {
        // If saving fails the app still works, it just asks again next time it opens.
      });
    },
    [setStartup],
  );

  const setFallbackCity = useCallback(
    (next: City | null) => {
      fallbackRef.current = next;
      if (next && startupRef.current === "choose-city") setCity(next);
    },
    [setCity],
  );

  useEffect(() => {
    let cancelled = false;

    async function pickStartupCity() {
      const startVersion = version.current;
      const userPickedMeanwhile = () => cancelled || version.current !== startVersion;

      // The city from last time.
      const saved = await loadSavedCity();
      if (userPickedMeanwhile()) return;
      if (saved) {
        setCityState(saved);
        setStartup("ready");
        // They were using their location last time, so quietly check where they are now.
        // askPermission is false, so nothing pops up when the app opens.
        if (saved.isCurrentLocation) {
          const here = await locateCurrentCity({ askPermission: false });
          if (!userPickedMeanwhile() && here.status === "found") setCity(here.city);
        }
        return;
      }

      // 2. GPS. This is where Android shows the permission pop-up.
      const here = await locateCurrentCity({ askPermission: true });
      if (userPickedMeanwhile()) return;
      if (here.status === "found") {
        setCity(here.city);
        return;
      }

      if (fallbackRef.current) {
        setCity(fallbackRef.current);
        return;
      }

      // Choose a City.
      setStartup("choose-city");
    }

    pickStartupCity();
    return () => {
      cancelled = true;
    };
    // setCity and setStartup never change, so this only runs once, when the app opens.
  }, [setCity, setStartup]);

  return (
    <SelectedCityContext.Provider value={{ city, setCity, startup, setFallbackCity }}>
      {children}
    </SelectedCityContext.Provider>
  );
}

export function useSelectedCity() {
  const value = useContext(SelectedCityContext);
  if (!value) throw new Error("useSelectedCity must be used inside SelectedCityProvider");
  return value;
}

export function useSelectCity() {
  const { setCity } = useSelectedCity();
  return (city: City) => {
    setCity(city);
    if (router.canDismiss()) router.dismissAll();
    router.navigate("/");
  };
}
export function useFallbackCity(city: City | undefined) {
  const { setFallbackCity } = useSelectedCity();
  // Only the coordinates matter, so a new object for the same city doesn't run this again.
  const key = city ? `${city.latitude},${city.longitude}` : "";
  const cityRef = useRef(city);
  useEffect(() => {
    cityRef.current = city;
  });
  useEffect(() => {
    setFallbackCity(cityRef.current ?? null);
  }, [key, setFallbackCity]);
}

/** Reads the city saved last time. Returns null if there isn't one or it looks wrong. */
async function loadSavedCity(): Promise<City | null> {
  try {
    const text = await AsyncStorage.getItem(STORAGE_KEY);
    if (!text) return null;
    const value = JSON.parse(text);
    const looksRight =
      typeof value?.name === "string" &&
      typeof value?.country === "string" &&
      typeof value?.latitude === "number" &&
      typeof value?.longitude === "number";
    return looksRight ? (value as City) : null;
  } catch {
    return null;
  }
}
