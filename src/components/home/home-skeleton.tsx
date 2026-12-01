import { StyleSheet, View } from "react-native";

import { CARD_WIDTH } from "@/components/home/hourly-forecast";
import { iconSize, minTouch, radius, spacing, typography, useThemeColors } from "@/theme";

/*
 * Adds up text and icons to keep blank cards same size
 */
const CURRENT_CARD_HEIGHT =
  spacing.edge * 2 + 
  typography.currentTemp.lineHeight +
  iconSize.large +
  typography.body.lineHeight + 
  spacing.tight * 2 +
  spacing.control * 2 +
  spacing.tight + // divider
  typography.caption.lineHeight +
  spacing.tight +
  typography.body.lineHeight; 

const HOUR_CARD_HEIGHT =
  spacing.edge * 2 +
  typography.caption.lineHeight +
  iconSize.small +
  typography.label.lineHeight +
  spacing.iconGap * 2;

const DAYS = 7;
const DAILY_CARD_HEIGHT = DAYS * (minTouch + spacing.control) + (DAYS - 1) * spacing.tight;
const HOUR_CARDS = 6;

/**
 * The blank cards we show while the weather loads,
 * same places as the current weather, the next 24 hours and the 7 day forecast.
 */
export function HomeSkeleton() {
  const colors = useThemeColors();
  const card = { backgroundColor: colors.surface, borderRadius: radius.card };

  return (
    <View
      accessible
      accessibilityLabel="Loading the weather"
      accessibilityRole="progressbar"
      style={styles.container}
    >
      <View style={[card, { height: CURRENT_CARD_HEIGHT }]} />
      <View style={styles.hourRow}>
        {Array.from({ length: HOUR_CARDS }, (_, index) => (
          <View key={index} style={[card, { width: CARD_WIDTH, height: HOUR_CARD_HEIGHT }]} />
        ))}
      </View>
      <View style={[card, { height: DAILY_CARD_HEIGHT }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.section,
  },
  hourRow: {
    flexDirection: "row",
    gap: spacing.iconGap,
    marginRight: -spacing.edge,
    overflow: "hidden",
  },
});
