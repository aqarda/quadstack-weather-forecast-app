import { Stack } from "expo-router";

import { SelectedCityProvider } from "@/state/selected-city";
import { TemperatureUnitProvider } from "@/state/temperature-unit";

export default function RootLayout() {
  return (
    <TemperatureUnitProvider>
      <SelectedCityProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </SelectedCityProvider>
    </TemperatureUnitProvider>
  );
}
