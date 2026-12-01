import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Icon } from "@/components/icon";
import { useSelectedCity } from "@/state/selected-city";
import { minTouch, spacing, typography, useThemeColors } from "@/theme";

/**
 * Home tab. The city name and search button follow home-01-loaded.
 * Current weather, next 24 hours and the 7-day forecast are added in Ticket 4.
 */
export default function HomeScreen() {
  const colors = useThemeColors();
  const { city } = useSelectedCity();

  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[typography.screenTitle, { color: colors.text }]} accessibilityRole="header">
          {city.name}
        </Text>
        <Pressable
          onPress={() => router.navigate("/locations/city-search", { withAnchor: true })}
          accessibilityRole="button"
          accessibilityLabel="Search for a city"
          style={styles.searchButton}
        >
          <Icon name="search" color={colors.textSecondary} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: spacing.edge,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  searchButton: {
    width: minTouch,
    height: minTouch,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -spacing.control,
  },
});
