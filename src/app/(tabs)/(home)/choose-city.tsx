import { router } from "expo-router";
import { Pressable, Text } from "react-native";

import { PlaceholderScreen } from "@/components/placeholder-screen";
import { typography, useThemeColors } from "@/theme";

/** Shown when location access is off or GPS fails (Flow 1). */
export default function ChooseCityScreen() {
  const colors = useThemeColors();

  return (
    <PlaceholderScreen figma="home-04-choose-city" owner="Member 2">
      <Pressable
        onPress={() => router.navigate("/locations/city-search", { withAnchor: true })}
        accessibilityRole="button"
      >
        <Text style={[typography.label, { color: colors.primary }]}>Search for a city</Text>
      </Pressable>
    </PlaceholderScreen>
  );
}
