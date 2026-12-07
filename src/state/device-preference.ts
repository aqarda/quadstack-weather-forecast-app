import "@/state/install-storage";
import { useCallback, useSyncExternalStore } from "react";
import { Platform } from "react-native";

import { useAccount } from "@/state/account";

const sessionValues = new Map<string, string>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (Platform.OS === "web") {
    window.addEventListener("storage", listener);
  }

  return () => {
    listeners.delete(listener);
    if (Platform.OS === "web") {
      window.removeEventListener("storage", listener);
    }
  };
}

export function readDevicePreference(key: string, fallback: string) {
  const temporary = sessionValues.get(key);
  if (temporary !== undefined) return temporary;

  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function useDevicePreference(key: string, fallback: string) {
  const { notify } = useAccount();

  const value = useSyncExternalStore(
    subscribe,
    () => readDevicePreference(key, fallback),
    () => fallback,
  );

  const setValue = useCallback(
    (next: string) => {
      try {
        localStorage.setItem(key, next);
        sessionValues.delete(key);
      } catch {
        sessionValues.set(key, next);
        notify(
          "Preference updated for this session. Device storage is unavailable.",
        );
      }

      for (const listener of listeners) listener();
    },
    [key, notify],
  );

  return [value, setValue] as const;
}
