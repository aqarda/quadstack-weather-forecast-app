import { router } from "expo-router";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CurrentWeatherCard } from "@/components/home/current-weather-card";
import { DailyForecast } from "@/components/home/daily-forecast";
import { HomeSkeleton } from "@/components/home/home-skeleton";
import { HourlyForecast } from "@/components/home/hourly-forecast";
import { Icon } from "@/components/icon";
import { SaveCityButton } from "@/components/save-city-button";
import { MessageView, OfflineView } from "@/components/state-views";
import { useSelectedCity } from "@/state/selected-city";
import { minTouch, spacing, typography, useThemeColors } from "@/theme";
import { formatClockTime } from "@/weather/format";
import { useForecast, type ForecastState } from "@/weather/use-forecast";

const openCitySearch = () =>
  router.navigate("/locations/city-search", { withAnchor: true });

export default function HomeScreen() {
  const colors = useThemeColors();
  const { city } = useSelectedCity();
  const state = useForecast();

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          state.status === "error" && styles.centered,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={state.status === "success" && state.refreshing}
            onRefresh={state.refresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
            progressBackgroundColor={colors.surface}
          />
        }
      >
        {state.status === "error" ? (
          state.error.kind === "offline" ? (
            <OfflineView onRetry={state.refresh} />
          ) : (
            <MessageView
              icon="alert-circle-filled"
              title="Weather unavailable"
              message={`SkyCast couldn't get the weather for ${city.name}. Try again or choose another city.`}
              action={{
                label: "Try it again",
                icon: "refresh",
                onPress: state.refresh,
              }}
              link={{ label: "Change City", onPress: openCitySearch }}
            />
          )
        ) : (
          <>
            <HomeHeader state={state} />
            <SaveCityButton city={city} />

            {state.status === "loading" ? (
              <HomeSkeleton />
            ) : (
              <>
                <CurrentWeatherCard
                  unit={state.forecast.unit}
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

                <Text
                  style={[
                    typography.caption,
                    styles.credit,
                    { color: colors.textSecondary },
                  ]}
                >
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

function HomeHeader({ state }: { state: ForecastState }) {
  const colors = useThemeColors();
  const { city } = useSelectedCity();
  const forecast = state.status === "success" ? state.forecast : null;
  const loading =
    state.status === "loading" ||
    (state.status === "success" && state.refreshing);
  const subtitleIcon = loading
    ? "refresh"
    : city.isCurrentLocation
      ? "navigate"
      : null;

  return (
    <View>
      <View style={styles.titleRow}>
        <Text
          style={[
            typography.screenTitle,
            styles.cityName,
            { color: colors.text },
          ]}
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
            forecast
              ? `Updated ${formatClockTime(forecast.current.time)}`
              : "Updating…",
          ]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    paddingHorizontal: spacing.edge,
    paddingBottom: spacing.section,
    gap: spacing.section,
  },
  centered: {
    flexGrow: 1,
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cityName: { flexShrink: 1 },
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
  section: { gap: spacing.control },
  credit: { textAlign: "center" },
});
