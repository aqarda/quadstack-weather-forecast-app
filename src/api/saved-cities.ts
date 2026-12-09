import { getClient } from "@/api/supabase";
import type { City } from "@/state/selected-city";

export async function saveCity(city: City, userId: string) {
  const { data, error } = await getClient()
    .from("saved_cities")
    .upsert(
      {
        user_id: userId,
        latitude: city.latitude,
        longitude: city.longitude,
        name: city.name,
        region: city.region ?? null,
        country: city.country,
      },
      {
        onConflict: "user_id,latitude,longitude",
        ignoreDuplicates: true,
      },
    )
    .select("user_id");

  if (error) throw error;

  return data?.length
    ? `${city.name} saved.`
    : `${city.name} is already saved.`;
}

export async function loadSavedCities(userId: string): Promise<City[]> {
  const { data, error } = await getClient()
    .from("saved_cities")
    .select("name, region, country, latitude, longitude")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    ...row,
    region: row.region ?? undefined,
  }));
}

export async function removeSavedCity(city: City, userId: string) {
  const { data, error } = await getClient()
    .from("saved_cities")
    .delete()
    .eq("user_id", userId)
    .eq("latitude", city.latitude)
    .eq("longitude", city.longitude)
    .select("user_id");

  if (error) throw error;

  if (!data?.length) {
    throw new Error(`${city.name} was not removed from your saved cities.`);
  }
}
