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

import {
  locateCurrentCity,
  type LocateResult,
} from "@/location/current-location";
import { useAccount } from "@/state/account";
import {
  readDevicePreference,
  useDevicePreference,
} from "@/state/device-preference";

export type City = {
  name: string;
  region?: string;
  country: string;
  latitude: number;
  longitude: number;
  isCurrentLocation?: boolean;
};

export const DEFAULT_CITY: City = {
  name: "Calgary",
  region: "Alberta",
  country: "Canada",
  latitude: 51.05011,
  longitude: -114.08529,
};

export function parseCity(raw: string): City | null {
  try {
    const city = JSON.parse(raw);

    if (
      !city ||
      typeof city.name !== "string" ||
      !city.name.trim() ||
      typeof city.country !== "string" ||
      (city.region != null && typeof city.region !== "string") ||
      !Number.isFinite(city.latitude) ||
      Math.abs(city.latitude) > 90 ||
      !Number.isFinite(city.longitude) ||
      Math.abs(city.longitude) > 180
    ) {
      return null;
    }

    return {
      name: city.name,
      region: city.region ?? undefined,
      country: city.country,
      latitude: city.latitude,
      longitude: city.longitude,
      ...(city.isCurrentLocation === true ? { isCurrentLocation: true } : {}),
    };
  } catch {
    return null;
  }
}

export type StartupStatus = "loading" | "ready" | "choose-city";

type SelectedCityContextValue = {
  city: City;
  setCity: (city: City) => void;
  startup: StartupStatus;
  locationServicesEnabled: boolean;
  setLocationServicesEnabled: (enabled: boolean) => void;
  requestLocation: (askPermission: boolean) => Promise<LocateResult>;
  setFallbackCity: (city: City | null) => void;
};

const SelectedCityContext = createContext<SelectedCityContextValue | null>(
  null,
);
const STORAGE_KEY = "skycast.selectedCity";
const LOCATION_MODE = "skycast.location-services";

export function SelectedCityProvider({ children }: { children: ReactNode }) {
  const { notify } = useAccount();
  const [locationMode, setLocationMode] = useDevicePreference(
    LOCATION_MODE,
    "on",
  );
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
        // The city stays selected for this session if storage fails.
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

  const selectFallbackOrPrompt = useCallback(() => {
    if (fallbackRef.current) setCity(fallbackRef.current);
    else setStartup("choose-city");
  }, [setCity, setStartup]);

  const requestLocation = useCallback(
    async (askPermission: boolean) => {
      const requestVersion = ++version.current;
      const result = await locateCurrentCity({ askPermission });

      if (version.current !== requestVersion) return result;

      if (result.status === "found") {
        setLocationMode("on");
        setCity(result.city);
      } else {
        if (result.status === "denied") setLocationMode("off");
        if (startupRef.current === "loading") selectFallbackOrPrompt();
      }

      return result;
    },
    [setCity, setLocationMode, selectFallbackOrPrompt],
  );

  function setLocationServicesEnabled(enabled: boolean) {
    setLocationMode(enabled ? "on" : "off");

    if (enabled) {
      void requestLocation(true).then((result) => {
        if (result.status === "denied") {
          notify("Location access is off. Choose your city manually.");
        }
        if (result.status === "failed") {
          notify(
            "Couldn't find your location. Try again or search for a city.",
          );
        }
      });
    } else {
      version.current += 1;

      if (city.isCurrentLocation) {
        setCity({ ...city, isCurrentLocation: false });
      } else if (startupRef.current === "loading") {
        selectFallbackOrPrompt();
      }
    }
  }

  useEffect(() => {
    let cancelled = false;
    const startVersion = version.current;
    const superseded = () => cancelled || version.current !== startVersion;

    async function pickStartupCity() {
      const saved = await loadSavedCity();
      if (superseded()) return;

      const enabled = readDevicePreference(LOCATION_MODE, "on") !== "off";

      if (saved) {
        setCityState(
          !enabled && saved.isCurrentLocation
            ? { ...saved, isCurrentLocation: false }
            : saved,
        );
        setStartup("ready");
        if (!saved.isCurrentLocation || !enabled) return;
      }

      if (enabled) {
        const result = await locateCurrentCity({ askPermission: !saved });
        if (superseded()) return;

        if (readDevicePreference(LOCATION_MODE, "on") === "off") {
          if (!saved) selectFallbackOrPrompt();
          return;
        }

        if (result.status === "found") {
          setCity(result.city);
          return;
        }

        if (result.status === "denied") {
          setLocationMode("off");
          if (saved?.isCurrentLocation) {
            setCity({ ...saved, isCurrentLocation: false });
          }
        }
      }

      if (!saved) selectFallbackOrPrompt();
    }

    void pickStartupCity();

    return () => {
      cancelled = true;
    };
  }, [setCity, setStartup, setLocationMode, selectFallbackOrPrompt]);

  return (
    <SelectedCityContext.Provider
      value={{
        city,
        setCity,
        startup,
        setFallbackCity,
        requestLocation,
        locationServicesEnabled: locationMode !== "off",
        setLocationServicesEnabled,
      }}
    >
      {children}
    </SelectedCityContext.Provider>
  );
}

export function useSelectedCity() {
  const value = useContext(SelectedCityContext);
  if (!value)
    throw new Error("useSelectedCity must be used inside SelectedCityProvider");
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
  const key = city ? `${city.latitude},${city.longitude}` : "";
  const cityRef = useRef(city);

  useEffect(() => {
    cityRef.current = city;
  });

  useEffect(() => {
    setFallbackCity(cityRef.current ?? null);
  }, [key, setFallbackCity]);
}

async function loadSavedCity(): Promise<City | null> {
  try {
    const text = await AsyncStorage.getItem(STORAGE_KEY);
    const city = text ? parseCity(text) : null;
    if (city) return city;
  } catch {
    // Earlier installations used the device preference store.
  }

  return parseCity(readDevicePreference("skycast.selected-city", ""));
}
