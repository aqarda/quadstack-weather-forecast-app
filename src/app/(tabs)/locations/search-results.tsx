import { Pressable, Text } from "react-native";

import { PlaceholderScreen } from "@/components/placeholder-screen";
import { useSelectCity } from "@/state/selected-city";
import { typography, useThemeColors } from "@/theme";

export default function SearchResultsScreen() {
  const colors = useThemeColors();
  const selectCity = useSelectCity();

  return (
    <PlaceholderScreen figma="Flow 2 (Search Results)" owner="Member 2">
      {/* Example only: shows how a result calls selectCity. Replace with real results. */}
      <Pressable
        onPress={() =>
          selectCity({
            name: "Edmonton",
            region: "Alberta",
            country: "Canada",
            latitude: 53.55014,
            longitude: -113.46871,
          })
        }
        accessibilityRole="button"
      >
        <Text style={[typography.label, { color: colors.primary }]}>
          Example result: Edmonton, Alberta, Canada
        </Text>
      </Pressable>
    </PlaceholderScreen>
  );
}
