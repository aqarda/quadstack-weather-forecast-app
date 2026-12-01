import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon, type IconName } from "@/components/icon";
import { iconSize, minTouch, spacing, typography, useThemeColors } from "@/theme";

type Action = { label: string; onPress: () => void };

type Props = {
  icon: IconName;
  title: string;
  message: string;
  action: Action;
  secondaryAction?: Action;
};

/**
 * The centred icon, title, message and button we show when something goes wrong
 * Other screens can use it too.
 */
export function StatusMessage({ icon, title, message, action, secondaryAction }: Props) {
  const colors = useThemeColors();

  return (
    <View style={styles.container}>
      <Icon name={icon} color={colors.error} size={iconSize.large} />
      <View style={styles.text}>
        <Text
          style={[typography.sectionHeading, styles.centered, { color: colors.text }]}
          accessibilityRole="header"
        >
          {title}
        </Text>
        <Text style={[typography.body, styles.centered, { color: colors.textSecondary }]}>
          {message}
        </Text>
      </View>

      <Pressable
        onPress={action.onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <Icon name="refresh" color={colors.onPrimary} />
        <Text style={[typography.label, { color: colors.onPrimary }]}>{action.label}</Text>
      </Pressable>

      {secondaryAction ? (
        <Pressable
          onPress={secondaryAction.onPress}
          accessibilityRole="button"
          style={styles.textButton}
        >
          <Text style={[typography.label, { color: colors.primary }]}>{secondaryAction.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: spacing.section,
    paddingHorizontal: spacing.edge,
  },
  text: {
    gap: spacing.iconGap,
  },
  centered: {
    textAlign: "center",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.iconGap,
    minHeight: minTouch,
    paddingHorizontal: spacing.section,
    borderRadius: minTouch / 2,
  },
  textButton: {
    minHeight: minTouch,
    justifyContent: "center",
    paddingHorizontal: spacing.control,
    marginTop: -spacing.control,
  },
});
