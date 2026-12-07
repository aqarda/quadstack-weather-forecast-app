import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { AccountProvider } from "@/state/account";
import { CityActionsProvider } from "@/state/city-actions";
import { SelectedCityProvider } from "@/state/selected-city";
import { TemperatureUnitProvider } from "@/state/temperature-unit";
import { useNavigationTheme } from "@/theme";

export default function RootLayout() {
  const navigationTheme = useNavigationTheme();

  return (
    <ThemeProvider value={navigationTheme}>
      <AccountProvider>
        <TemperatureUnitProvider>
          <SelectedCityProvider>
            <CityActionsProvider>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
              </Stack>
            </CityActionsProvider>
          </SelectedCityProvider>
        </TemperatureUnitProvider>
      </AccountProvider>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
