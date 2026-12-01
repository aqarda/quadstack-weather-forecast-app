import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon } from "@/components/icon";
import type { City } from "@/state/selected-city";
import { minTouch, spacing, typography, useThemeColors } from "@/theme";
export function placeLabel(city: City) {
  return [city.region, city.country].filter(Boolean).join(", ");
}

type Props = {
  city: City;
  /** Tapping the row shows this city on Home. */
  onPress: () => void;
  onSave?: () => void;
  saved?: boolean;
};

export function CityRow({ city, onPress, onSave, saved = false }: Props) {
  const colors = useThemeColors();
  const place = placeLabel(city);

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={place ? `${city.name}, ${place}` : city.name}
        accessibilityHint="Shows this city's weather on Home"
        style={({ pressed }) => [styles.main, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Icon name="location" color={colors.primary} />
        <View style={styles.names}>
          <Text style={[typography.label, { color: colors.text }]}>{city.name}</Text>
          {place ? (
            <Text style={[typography.caption, { color: colors.textSecondary }]}>{place}</Text>
          ) : null}
        </View>
      </Pressable>
      {onSave ? (
        <Pressable
          onPress={onSave}
          accessibilityRole="button"
          accessibilityLabel={saved ? `${city.name} is saved` : `Save ${city.name}`}
          accessibilityState={{ selected: saved }}
          style={styles.save}
        >
          <Icon name={saved ? "bookmark-filled" : "bookmark"} color={colors.error} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.control,
    minHeight: minTouch + spacing.iconGap,
    paddingLeft: spacing.edge,
    paddingVertical: spacing.tight,
  },
  names: {
    flex: 1,
  },
  save: {
    width: minTouch,
    height: minTouch,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.tight,
  },
});
