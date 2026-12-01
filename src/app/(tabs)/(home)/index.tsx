import { router } from "expo-router";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CurrentWeatherCard } from "@/components/home/current-weather-card";
import { DailyForecast } from "@/components/home/daily-forecast";
import { HomeSkeleton } from "@/components/home/home-skeleton";
import { HourlyForecast } from "@/components/home/hourly-forecast";
import { Icon } from "@/components/icon";
import { StatusMessage } from "@/components/status-message";
import { useSelectedCity } from "@/state/selected-city";
import { minTouch, spacing, typography, useThemeColors } from "@/theme";
import { formatClockTime } from "@/weather/format";
import { useForecast, type ForecastState } from "@/weather/use-forecast";

const openCitySearch = () => router.navigate("/locations/city-search", { withAnchor: true });

/**
 * The Home tab. It shows the weather for the selected city (Figma home-01-loaded),
 * blank cards while it loads (home-02-loading), and a message with "Try it again"
 * when there's no internet or the weather can't be loaded (home-05 and home-06).
 * Pulling down on the screen loads the weather again.
 */
export default function HomeScreen() {
  const colors = useThemeColors();
  const { city } = useSelectedCity();
  const state = useForecast();

  return (
    <SafeAreaView edges={["top"]} style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, state.status === "error" && styles.centered]}
        refreshControl={
          <RefreshControl
            // The spinner only shows while we already have weather on screen. Otherwise the blank cards show instead.
            refreshing={state.status === "success" && state.refreshing}
            onRefresh={state.refresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
            progressBackgroundColor={colors.surface}
          />
        }
      >
        {state.status === "error" ? (
          // The error mockups don't have the city header, just the message in the middle.
          state.error.kind === "offline" ? (
            <StatusMessage
              icon="alert-circle"
              title="No internet connection"
              message="Check your Wi-Fi or mobile data, then try it again."
              action={{ label: "Try it again", onPress: state.refresh }}
            />
          ) : (
            <StatusMessage
              icon="alert-circle"
              title="Weather unavailable"
              message={`SkyCast couldn't get the weather for ${city.name}. Try again or choose another city.`}
              action={{ label: "Try it again", onPress: state.refresh }}
              secondaryAction={{ label: "Change City", onPress: openCitySearch }}
            />
          )
        ) : (
          <>
            <HomeHeader state={state} />

            {state.status === "loading" ? (
              <HomeSkeleton />
            ) : (
              <>
                <CurrentWeatherCard
                  current={state.forecast.current}
                  today={state.forecast.daily[0]}
                />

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
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/** The city name, the search button and "Current Location · Updated 2:15 PM" under them. */
function HomeHeader({ state }: { state: ForecastState }) {
  const colors = useThemeColors();
  const { city } = useSelectedCity();
  const forecast = state.status === "success" ? state.forecast : null;
  // home-02-loading swaps the location arrow for the refresh icon while the weather loads.
  const loading = state.status === "loading" || (state.status === "success" && state.refreshing);
  const subtitleIcon = loading ? "refresh" : city.isCurrentLocation ? "navigate" : null;

  return (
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
          onPress={openCitySearch}
          accessibilityRole="button"
          accessibilityLabel="Search for a city"
          style={styles.searchButton}
        >
          <Icon name="search" color={colors.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.subtitleRow}>
        {subtitleIcon ? (
          <Icon
            name={subtitleIcon}
            color={colors.textSecondary}
            size={typography.caption.lineHeight}
          />
        ) : null}
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          {[
            city.isCurrentLocation ? "Current Location" : null,
            forecast ? `Updated ${formatClockTime(forecast.current.time)}` : "Updating…",
          ]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>
    </View>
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
  // Fills the screen so the error message sits in the middle and can still be pulled down.
  centered: {
    flexGrow: 1,
    justifyContent: "center",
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
