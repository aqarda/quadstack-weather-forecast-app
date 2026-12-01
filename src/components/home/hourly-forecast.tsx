import { FlatList, StyleSheet, Text, View } from "react-native";

import type { HourlyForecast as Hour } from "@/api/open-meteo";
import { WeatherIcon } from "@/components/weather-icon";
import { minTouch, radius, spacing, typography, useThemeColors } from "@/theme";
import { weatherCondition } from "@/weather/conditions";
import { formatHour, formatTemperature } from "@/weather/format";

/**
 * Every card is the same width so the row lines up, and it fits the widest time.
 */
const CARD_WIDTH = minTouch + spacing.section;

/**
 * The Next 24 Hours row on Home. It scrolls sideways through all 24 hours,
 * and each card shows the time, the weather icon and the temperature.
 */
export function HourlyForecast({ hours }: { hours: Hour[] }) {
  return (
    <FlatList
      horizontal
      data={hours}
      keyExtractor={(hour) => hour.time}
      renderItem={({ item, index }) => <HourCard hour={item} isNow={index === 0} />}
      showsHorizontalScrollIndicator={false}
      // The row goes all the way to the screen edges but the first card still lines up with the rest of Home.
      style={styles.list}
      contentContainerStyle={styles.content}
    />
  );
}

function HourCard({ hour, isNow }: { hour: Hour; isNow: boolean }) {
  const colors = useThemeColors();
  const condition = weatherCondition(hour.weatherCode, hour.isDay);
  const time = isNow ? "Now" : formatHour(hour.time);
  const temperature = formatTemperature(hour.temperature);

  return (
    <View
      accessible
      accessibilityLabel={`${time}, ${condition.label}, ${temperature}`}
      style={[styles.card, { backgroundColor: colors.surface }]}
    >
      <Text style={[typography.caption, { color: colors.textSecondary }]}>{time}</Text>
      <WeatherIcon name={condition.icon} color={colors.text} />
      <Text style={[typography.label, { color: colors.text }]}>{temperature}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    marginHorizontal: -spacing.edge,
    flexGrow: 0,
  },
  content: {
    paddingHorizontal: spacing.edge,
    gap: spacing.iconGap,
  },
  card: {
    width: CARD_WIDTH,
    alignItems: "center",
    gap: spacing.iconGap,
    paddingVertical: spacing.edge,
    borderRadius: radius.card,
  },
});
