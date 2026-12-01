import { Fragment } from "react";
import { StyleSheet, Text, View } from "react-native";

import type { DailyForecast as Day } from "@/api/open-meteo";
import { Divider } from "@/components/divider";
import { WeatherIcon } from "@/components/weather-icon";
import { minTouch, radius, spacing, typography, useThemeColors } from "@/theme";
import { weatherCondition } from "@/weather/conditions";
import { formatDay, formatDayLong, formatTemperature } from "@/weather/format";

/**
 * The 7-day forecast card on Home. Each row shows the day, the weather icon and label,
 * and the high and low, with a divider between rows.
 */
export function DailyForecast({ days }: { days: Day[] }) {
  const colors = useThemeColors();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      {days.map((day, index) => (
        <Fragment key={day.date}>
          {index > 0 ? <Divider /> : null}
          <DayRow day={day} index={index} />
        </Fragment>
      ))}
    </View>
  );
}

function DayRow({ day, index }: { day: Day; index: number }) {
  const colors = useThemeColors();
  // The 7 day forecast always uses the day icon, even for today.
  const condition = weatherCondition(day.weatherCode);
  const high = formatTemperature(day.max);
  const low = formatTemperature(day.min);

  return (
    <View
      accessible
      accessibilityLabel={`${formatDayLong(day.date, index)}, ${condition.label}, high ${high}, low ${low}`}
      style={styles.row}
    >
      <Text style={[typography.label, styles.day, { color: colors.text }]}>
        {formatDay(day.date, index)}
      </Text>
      <WeatherIcon name={condition.icon} color={colors.text} />
      <Text style={[typography.body, styles.condition, { color: colors.text }]} numberOfLines={1}>
        {condition.label}
      </Text>
      <Text style={[typography.label, styles.temperature, { color: colors.text }]}>{high}</Text>
      <Text style={[typography.body, styles.temperature, { color: colors.textSecondary }]}>
        {low}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    paddingHorizontal: spacing.edge,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: minTouch + spacing.control,
    gap: spacing.control,
  },
  // Fixed widths keep the icons and temperatures lined up from row to row.
  day: {
    width: minTouch + spacing.iconGap,
  },
  condition: {
    flex: 1,
  },
  temperature: {
    width: minTouch - spacing.control,
    textAlign: "right",
  },
});
