import { Stack } from "expo-router";

import { SelectedCityProvider } from "@/state/selected-city";

export default function RootLayout() {
  return (
    <SelectedCityProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </SelectedCityProvider>
  );
}
