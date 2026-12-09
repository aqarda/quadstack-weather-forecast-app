import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { ChooseCityView } from "@/components/choose-city-view";
import { StartupLoadingView } from "@/components/state-views";
import { stackScreenOptions } from "@/components/stack-screen-options";
import { useSelectedCity } from "@/state/selected-city";
import { useThemeColors } from "@/theme";

export const unstable_settings = { anchor: "index" };

export default function HomeStackLayout() {
  const colors = useThemeColors();
  const { startup } = useSelectedCity();

  if (startup === "loading") return <StartupLoadingView />;
  if (startup === "choose-city") {
    return (
      <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.background }}>
        <ChooseCityView />
      </SafeAreaView>
    );
  }

  return (
    <Stack screenOptions={stackScreenOptions(colors)}>
      {/* Home shows the city name as its title, so it has no header. */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="choose-city" options={{ title: "Choose a City" }} />
    </Stack>
  );
}
