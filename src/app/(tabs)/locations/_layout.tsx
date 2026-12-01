import { Stack } from "expo-router";

import { stackScreenOptions } from "@/components/stack-screen-options";
import { useThemeColors } from "@/theme";

// Keeps Locations underneath when another tab opens city search, so back returns here.
export const unstable_settings = { anchor: "index" };

export default function LocationsStackLayout() {
  const colors = useThemeColors();

  return (
    <Stack screenOptions={stackScreenOptions(colors)}>
      <Stack.Screen name="index" options={{ title: "Locations" }} />
      <Stack.Screen name="city-search" options={{ title: "Search for a city" }} />
      <Stack.Screen name="search-results" options={{ title: "Search results" }} />
    </Stack>
  );
}
