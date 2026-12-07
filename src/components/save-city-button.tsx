import { Action } from "@/components/account-ui";
import { useAccount } from "@/state/account";
import { useCityActions, type SaveOrigin } from "@/state/city-actions";
import type { City } from "@/state/selected-city";

export function SaveCityButton({
  city,
  origin = "/",
}: {
  city: City;
  origin?: SaveOrigin;
}) {
  const { ready } = useAccount();
  const { saveCity, isSaved, saving } = useCityActions();
  const saved = isSaved(city);

  return (
    <Action
      label={saved ? "Saved" : saving ? "Saving…" : "Save city"}
      disabled={!ready || saving || saved}
      onPress={() => saveCity(city, origin)}
    />
  );
}
