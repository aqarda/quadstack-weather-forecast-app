import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { Icon, type IconName } from "@/components/icon";
import { minTouch, radius, spacing, typography, useThemeColors } from "@/theme";

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  /** Icon before the label, like the search icon in "Search for a city". */
  icon?: IconName;
  /** Shows a spinner and busyLabel, and ignores taps while something is running. */
  busy?: boolean;
  busyLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton({
  label,
  onPress,
  icon,
  busy = false,
  busyLabel,
  style,
}: PrimaryButtonProps) {
  const colors = useThemeColors();
  const shownLabel = busy && busyLabel ? busyLabel : label;

  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityLabel={shownLabel}
      accessibilityState={{ busy, disabled: busy }}
      style={({ pressed }) => [
        styles.primary,
        { backgroundColor: colors.primary, opacity: pressed ? 0.7 : 1 },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={colors.onPrimary} />
      ) : icon ? (
        <Icon name={icon} color={colors.onPrimary} />
      ) : null}
      <Text style={[typography.label, { color: colors.onPrimary }]}>{shownLabel}</Text>
    </Pressable>
  );
}

export function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useThemeColors();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.text, { opacity: pressed ? 0.7 : 1 }]}
    >
      <Text style={[typography.label, { color: colors.primary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    gap: spacing.iconGap,
    minHeight: minTouch,
    paddingHorizontal: spacing.section,
    borderRadius: radius.control,
  },
  text: {
    minHeight: minTouch,
    paddingHorizontal: spacing.control,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
});
