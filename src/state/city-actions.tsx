import { createContext, useContext } from "react";

import type { City } from "@/state/selected-city";
export type CityActions = {
  /** Called when the bookmark is tapped. Show the "saved" or "sign in" message from here. */
  saveCity?: (city: City) => void;
  /** True for a city that's already saved, so it shows a filled bookmark. */
  isSaved?: (city: City) => boolean;
};

const CityActionsContext = createContext<CityActions>({});

export const CityActionsProvider = CityActionsContext.Provider;

export function useCityActions() {
  return useContext(CityActionsContext);
}
