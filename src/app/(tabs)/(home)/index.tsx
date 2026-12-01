import { router } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CurrentWeatherCard } from "@/components/home/current-weather-card";
import { DailyForecast } from "@/components/home/daily-forecast";
import { HourlyForecast } from "@/components/home/hourly-forecast";
import { Icon } from "@/components/icon";
import { useSelectedCity } from "@/state/selected-city";
import { minTouch, spacing, typography, useThemeColors } from "@/theme";
import { formatClockTime } from "@/weather/format";
import { useForecast } from "@/weather/use-forecast";

/**
 * The Home tab (Figma home-01-loaded). It shows the weather for the selected city:
 * the current weather card, the next 24 hours and the 7 day forecast.
 */
export default function HomeScreen() {
  const colors = useThemeColors();
  const { city } = useSelectedCity();
  const state = useForecast();

  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <View style={styles.titleRow}>
            <Text
              style={[typography.screenTitle, styles.cityName, { color: colors.text }]}
              accessibilityRole="header"
              numberOfLines={1}
            >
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

          {/* "Current Location · Updated 2:15 PM" under the city name. */}
          <View style={styles.subtitleRow}>
            {city.isCurrentLocation ? (
              <Icon
                name="navigate"
                color={colors.textSecondary}
                size={typography.caption.lineHeight}
              />
            ) : null}
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {[
                city.isCurrentLocation ? "Current Location" : null,
                state.status === "success"
                  ? `Updated ${formatClockTime(state.forecast.current.time)}`
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>
        </View>

        {state.status === "success" ? (
          <>
            <CurrentWeatherCard current={state.forecast.current} today={state.forecast.daily[0]} />

            <View style={styles.section}>
              <Text
                style={[typography.sectionHeading, { color: colors.text }]}
                accessibilityRole="header"
              >
                Next 24 Hours
              </Text>
              <HourlyForecast hours={state.forecast.hourly} />
            </View>

            <View style={styles.section}>
              <Text
                style={[typography.sectionHeading, { color: colors.text }]}
                accessibilityRole="header"
              >
                7-day forecast
              </Text>
              <DailyForecast days={state.forecast.daily} />
            </View>

            {/* Open-Meteo's license asks us to credit them wherever we show their data. */}
            <Text style={[typography.caption, styles.credit, { color: colors.textSecondary }]}>
              Weather data by Open-Meteo.com
            </Text>
          </>
        ) : state.status === "loading" ? (
          // TODO (Ticket 5): swap this for the home-02-loading design.
          <ActivityIndicator color={colors.primary} accessibilityLabel="Loading the weather" />
        ) : (
          // TODO (Ticket 5): swap this for home-05-no-internet / home-06-weather-unavailable with "Try again".
          <Text style={[typography.body, { color: colors.error }]}>{state.error.message}</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.edge,
    paddingBottom: spacing.section,
    gap: spacing.section,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cityName: {
    flexShrink: 1,
  },
  searchButton: {
    width: minTouch,
    height: minTouch,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -spacing.control,
  },
  subtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.tight,
  },
  section: {
    gap: spacing.control,
  },
  credit: {
    textAlign: "center",
  },
});
