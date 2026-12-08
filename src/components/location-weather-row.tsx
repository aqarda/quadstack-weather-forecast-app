import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { fetchForecast, type Forecast } from "@/api/open-meteo";
import { Icon } from "@/components/icon";
import { WeatherIcon } from "@/components/weather-icon";
import type { City } from "@/state/selected-city";
import { useTemperatureUnit } from "@/state/temperature-unit";
import { spacing, typography, useThemeColors } from "@/theme";
import { weatherCondition } from "@/weather/conditions";
import { formatTemperature } from "@/weather/format";

type Props = {
  city: City;
  onPress: () => void;
  onRemove?: () => void;
  current?: boolean;
};

export function LocationWeatherRow({
  city,
  onPress,
  onRemove,
  current = false,
}: Props) {
  const colors = useThemeColors();
  const { unit } = useTemperatureUnit();
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setWeatherLoading(true);
    setForecast(null);

    fetchForecast(city, unit, controller.signal)
      .then((result) => {
        if (active) {
          setForecast(result);
        }
      })
      .catch(() => {
        // The city remains usable even if its weather cannot be loaded.
      })
      .finally(() => {
        if (active) {
          setWeatherLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [city.latitude, city.longitude, unit]);

  const condition = forecast
    ? weatherCondition(forecast.current.weatherCode, forecast.current.isDay)
    : null;

  const place = [city.region, city.country].filter(Boolean).join(", ");

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Show weather for ${city.name}${place ? `, ${place}` : ""}`}
        style={({ pressed }) => [styles.main, { opacity: pressed ? 0.7 : 1 }]}
      >
        <View style={styles.cityDetails}>
          <View style={styles.nameLine}>
            <Text
              style={[typography.label, { color: colors.text }]}
              numberOfLines={1}
            >
              {city.name}
            </Text>
            {current ? (
              <Text style={[typography.caption, { color: colors.primary }]}>
                Current
              </Text>
            ) : null}
          </View>

          {place ? (
            <Text
              style={[typography.caption, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {place}
            </Text>
          ) : null}
        </View>

        <View style={styles.weather}>
          {weatherLoading ? (
            <ActivityIndicator size="small" color={colors.textSecondary} />
          ) : forecast && condition ? (
            <>
              <WeatherIcon
                name={condition.icon}
                color={colors.text}
                size={28}
              />
              <Text style={[typography.label, { color: colors.text }]}>
                {formatTemperature(forecast.current.temperature)}
              </Text>
            </>
          ) : (
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Unavailable
            </Text>
          )}
        </View>
      </Pressable>

      {onRemove ? (
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${city.name}`}
          hitSlop={8}
          style={styles.remove}
        >
          <Icon name="close" color={colors.error} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 76,
    gap: spacing.control,
  },
  main: {
    flex: 1,
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.control,
  },
  cityDetails: {
    flex: 1,
    gap: spacing.tight,
  },
  nameLine: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.tight,
  },
  weather: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    minWidth: 76,
    gap: spacing.tight,
  },
  remove: {
    width: 40,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
});
