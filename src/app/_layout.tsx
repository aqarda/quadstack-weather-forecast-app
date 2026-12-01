import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { SelectedCityProvider } from "@/state/selected-city";
import { TemperatureUnitProvider } from "@/state/temperature-unit";
import { useNavigationTheme } from "@/theme";

export default function RootLayout() {
  const navigationTheme = useNavigationTheme();

  return (
    // Our colours for the navigation, so light and dark mode both match the Figma palette.
    <ThemeProvider value={navigationTheme}>
      <TemperatureUnitProvider>
        <SelectedCityProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
          </Stack>
        </SelectedCityProvider>
      </TemperatureUnitProvider>
      {/* auto picks dark status bar icons in light mode and light icons in dark mode. */}
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
