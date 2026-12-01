import { useState } from "react";

import { locateCurrentCity, type LocateResult } from "@/location/current-location";
import { useSelectedCity } from "@/state/selected-city";

export function useMyLocation() {
  const { setCity } = useSelectedCity();
  const [locating, setLocating] = useState(false);

  async function locate(): Promise<LocateResult> {
    setLocating(true);
    try {
      const result = await locateCurrentCity({ askPermission: true });
      if (result.status === "found") setCity(result.city);
      return result;
    } finally {
      setLocating(false);
    }
  }

  return { locate, locating };
}
