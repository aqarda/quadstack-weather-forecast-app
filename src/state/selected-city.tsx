import { router } from "expo-router";
import { createContext, useContext, useState, type ReactNode } from "react";

/** A city as returned by the Open-Meteo geocoding API. */
export type City = {
  name: string;
  region?: string; // admin1, e.g. "Alberta"
  country: string;
  latitude: number;
  longitude: number;
  /** True when this city came from GPS, so Home shows "Current Location" (home-01-loaded). */
  isCurrentLocation?: boolean;
};

/**
 * Shown until GPS or search picks a city. Calgary matches the Figma mockups.
 * Member 2 (GPS) decides which city shows when the app opens.
 */
export const DEFAULT_CITY: City = {
  name: "Calgary",
  region: "Alberta",
  country: "Canada",
  latitude: 51.05011,
  longitude: -114.08529,
};

type SelectedCityContextValue = {
  city: City;
  setCity: (city: City) => void;
};

const SelectedCityContext = createContext<SelectedCityContextValue | null>(null);

// TODO: save the selected city on the phone (AsyncStorage) so it survives a restart.
export function SelectedCityProvider({ children }: { children: ReactNode }) {
  const [city, setCity] = useState<City>(DEFAULT_CITY);
  return (
    <SelectedCityContext.Provider value={{ city, setCity }}>
      {children}
    </SelectedCityContext.Provider>
  );
}

export function useSelectedCity() {
  const value = useContext(SelectedCityContext);
  if (!value) throw new Error("useSelectedCity must be used inside SelectedCityProvider");
  return value;
}

/**
 * Use this from any screen that picks a city (search results, saved cities, GPS).
 * It sets the city, closes the current stack, and switches to Home, which loads the new weather.
 */
export function useSelectCity() {
  const { setCity } = useSelectedCity();
  return (city: City) => {
    setCity(city);
    if (router.canDismiss()) router.dismissAll();
    router.navigate("/");
  };
}
