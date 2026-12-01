import { StyleSheet, Text, View } from "react-native";

import type { CurrentWeather, DailyForecast } from "@/api/open-meteo";
import { Divider } from "@/components/divider";
import { WeatherIcon } from "@/components/weather-icon";
import { iconSize, radius, spacing, typography, useThemeColors } from "@/theme";
import { weatherCondition } from "@/weather/conditions";
import { formatHumidity, formatTemperature, formatWind } from "@/weather/format";

type Props = {
  current: CurrentWeather;
  /** Todays row from the 7 day forecast, for the high and low. */
  today: DailyForecast;
};

/**
 * The big card at the top of Home. the temperature, the weather icon and label,
 * todays high and low, and then feels like, wind and humidity along the bottom.
 */
export function CurrentWeatherCard({ current, today }: Props) {
  const colors = useThemeColors();
  const condition = weatherCondition(current.weatherCode, current.isDay);
  const high = formatTemperature(today.max);
  const low = formatTemperature(today.min);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      {/* We read the top part out as one sentence so screen readers dont jump between small pieces. */}
      <View
        accessible
        accessibilityLabel={`${formatTemperature(current.temperature)}, ${condition.label}, high ${high}, low ${low}`}
        style={styles.summary}
      >
        <Text style={[typography.currentTemp, { color: colors.text }]}>
          {formatTemperature(current.temperature)}
        </Text>
        <View style={styles.conditionRow}>
          <WeatherIcon name={condition.icon} color={colors.text} size={iconSize.large} />
          <Text style={[typography.sectionHeading, { color: colors.text }]}>{condition.label}</Text>
        </View>
        <Text style={[typography.body, { color: colors.textSecondary }]}>
          High {high} | Low {low}
        </Text>
      </View>

      <Divider />

      <View style={styles.details}>
        <Detail label="Feels like" value={formatTemperature(current.feelsLike)} />
        <Detail label="Wind" value={formatWind(current.windSpeed, current.windDirection)} />
        <Detail label="Humidity" value={formatHumidity(current.humidity)} showWaterIcon />
      </View>
    </View>
  );
}

type DetailProps = {
  label: string;
  value: string;
  /** Foundations only has an icon for humidity (the water drop), so the other two dont get one. */
  showWaterIcon?: boolean;
};

function Detail({ label, value, showWaterIcon }: DetailProps) {
  const colors = useThemeColors();
  return (
    <View accessible accessibilityLabel={`${label} ${value}`} style={styles.detail}>
      <View style={styles.detailLabel}>
        {showWaterIcon ? (
          <WeatherIcon
            name="water"
            color={colors.textSecondary}
            size={typography.caption.lineHeight}
          />
        ) : null}
        <Text style={[typography.caption, { color: colors.textSecondary }]}>{label}</Text>
      </View>
      <Text style={[typography.body, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    padding: spacing.edge,
    gap: spacing.control,
  },
  summary: {
    gap: spacing.tight,
  },
  conditionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.iconGap,
  },
  details: {
    flexDirection: "row",
  },
  detail: {
    flex: 1,
    alignItems: "center",
    gap: spacing.tight,
  },
  detailLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.tight,
  },
});
