import { useCallback, useState } from "react";

import { useSelectedCity } from "@/state/selected-city";

export function useMyLocation() {
  const { requestLocation } = useSelectedCity();
  const [locating, setLocating] = useState(false);

  const locate = useCallback(
    async (askPermission = true) => {
      setLocating(true);
      try {
        return await requestLocation(askPermission);
      } finally {
        setLocating(false);
      }
    },
    [requestLocation],
  );

  return { locate, locating };
}
