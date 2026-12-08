import { router } from "expo-router";
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  removeSavedCity as deleteSavedCity,
  loadSavedCities,
  saveCity as storeCity,
} from "@/api/saved-cities";
import { accountError } from "@/api/supabase";
import { ConfirmDialog } from "@/components/account-ui";
import { useAccount } from "@/state/account";
import { useFallbackCity, type City } from "@/state/selected-city";

export type SaveOrigin = "/" | "/locations" | "/locations/search-results";

type PendingSave = {
  city: City;
  origin: SaveOrigin;
  searchName?: string;
};

type SavedList =
  | { cities: City[]; error?: never }
  | { cities?: never; error: string };

export type CityActions = {
  saveCity: (city: City, origin?: SaveOrigin, searchName?: string) => void;
  removeCity: (city: City) => Promise<void>;
  isSaved: (city: City) => boolean;
  saving: boolean;
  savedList: SavedList | null;
  refreshSavedCities: () => void;
};

const CityActionsContext = createContext<CityActions | null>(null);

export function CityActionsProvider({ children }: { children: ReactNode }) {
  const { session, ready, notify } = useAccount();
  const userId = session?.user.id;

  const [pending, setPending] = useState<PendingSave | null>(null);
  const [saving, setSaving] = useState(false);
  const writing = useRef(false);

  const [revision, refreshSavedCities] = useReducer(
    (value: number) => value + 1,
    0,
  );

  const [result, setResult] = useState<{
    userId: string;
    list: SavedList;
  } | null>(null);

  const savedList = result && result.userId === userId ? result.list : null;

  useEffect(() => {
    if (!userId) return;
    let active = true;

    loadSavedCities(userId)
      .then((cities) => {
        if (active) setResult({ userId, list: { cities } });
      })
      .catch((error) => {
        if (active) setResult({ userId, list: { error: accountError(error) } });
      });

    return () => {
      active = false;
    };
  }, [userId, revision]);

  useFallbackCity(savedList?.cities?.[0]);

  function isSaved(city: City) {
    return (
      savedList?.cities?.some(
        (saved) =>
          saved.latitude === city.latitude &&
          saved.longitude === city.longitude,
      ) ?? false
    );
  }

  async function saveCity(
    city: City,
    origin: SaveOrigin = "/",
    searchName?: string,
  ) {
    if (!ready || writing.current) return;

    if (!userId) {
      setPending({ city, origin, searchName });
      return;
    }

    writing.current = true;
    setSaving(true);

    try {
      notify(await storeCity(city, userId));
      refreshSavedCities();
    } catch (error) {
      notify(accountError(error));
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  async function removeCity(city: City) {
    if (!ready || !userId || writing.current) return;

    writing.current = true;
    setSaving(true);

    try {
      await deleteSavedCity(city, userId);
      notify(`${city.name} removed from saved cities.`);
      refreshSavedCities();
    } catch (error) {
      notify(accountError(error));
      throw error;
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  function openAuth(pathname: "/settings/sign-in" | "/settings/register") {
    if (!pending) return;

    const params = {
      pendingCity: JSON.stringify(pending.city),
      origin: pending.origin,
      ...(pending.searchName ? { searchName: pending.searchName } : {}),
    };

    setPending(null);
    router.push({ pathname, params }, { withAnchor: true });
  }

  return (
    <CityActionsContext.Provider
      value={{
        saveCity,
        removeCity,
        isSaved,
        saving,
        savedList,
        refreshSavedCities,
      }}
    >
      {children}
      <ConfirmDialog
        visible={pending !== null}
        title="Sign in to save cities"
        message={`Sign in to add ${pending?.city.name ?? "this city"} to your saved cities.`}
        confirmLabel="Sign in"
        onConfirm={() => openAuth("/settings/sign-in")}
        alternative={{
          label: "Register",
          onPress: () => openAuth("/settings/register"),
        }}
        cancelLabel="Not now"
        onCancel={() => setPending(null)}
      />
    </CityActionsContext.Provider>
  );
}

export function useCityActions() {
  const value = useContext(CityActionsContext);
  if (!value) throw new Error("useCityActions requires CityActionsProvider");
  return value;
}
