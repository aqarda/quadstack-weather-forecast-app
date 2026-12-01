import { Stack } from "expo-router";

import { stackScreenOptions } from "@/components/stack-screen-options";
import { useThemeColors } from "@/theme";

export const unstable_settings = { anchor: "index" };

export default function HomeStackLayout() {
  const colors = useThemeColors();

  return (
    <Stack screenOptions={stackScreenOptions(colors)}>
      {/* Home shows the city name as its title, so it has no header (home-01-loaded). */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="choose-city" options={{ title: "Choose a city" }} />
    </Stack>
  );
}
