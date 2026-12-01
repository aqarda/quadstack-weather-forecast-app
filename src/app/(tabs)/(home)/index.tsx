import { router } from "expo-router";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CurrentWeatherCard } from "@/components/home/current-weather-card";
import { DailyForecast } from "@/components/home/daily-forecast";
import { HomeSkeleton } from "@/components/home/home-skeleton";
import { HourlyForecast } from "@/components/home/hourly-forecast";
import { Icon } from "@/components/icon";
import { MessageView, OfflineView } from "@/components/state-views";
import { useSelectedCity } from "@/state/selected-city";
import { minTouch, spacing, typography, useThemeColors } from "@/theme";
import { formatClockTime } from "@/weather/format";
import { useForecast, type ForecastState } from "@/weather/use-forecast";

const openCitySearch = () => router.navigate("/locations/city-search", { withAnchor: true });

/**
 * Home tab. Shows the weather for the selected city, blank cards while it loads,
 * and a message with "Try it again" when there's no internet or no weather.
 * Pull down to load it again.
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
            // Spinner only shows when weather is already on screen, otherwise the blank cards show
            refreshing={state.status === "success" && state.refreshing}
            onRefresh={state.refresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
            progressBackgroundColor={colors.surface}
          />
        }
      >
        {state.status === "error" ? (
          // No city header on the error screens, just the message
          state.error.kind === "offline" ? (
            <OfflineView onRetry={state.refresh} />
          ) : (
            <MessageView
              icon="alert-circle-filled"
              title="Weather unavailable"
              message={`SkyCast couldn't get the weather for ${city.name}. Try again or choose another city.`}
              action={{ label: "Try it again", icon: "refresh", onPress: state.refresh }}
              link={{ label: "Change City", onPress: openCitySearch }}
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

/** City name, search button and "Current Location · Updated 2:15 PM" under them. */
function HomeHeader({ state }: { state: ForecastState }) {
  const colors = useThemeColors();
  const { city } = useSelectedCity();
  const forecast = state.status === "success" ? state.forecast : null;
  // Refresh icon instead of the location arrow while loading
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
  // Fills the screen so the error message is centred and can still be pulled down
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
