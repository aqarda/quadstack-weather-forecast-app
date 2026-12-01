import type { NativeStackHeaderProps } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/icon";
import { minTouch, spacing, typography, useThemeColors } from "@/theme";

/**
 * Header for stacked screens, matching the Figma mockups (e.g. settings-03-sign-in):
 * back arrow, screen title on the left, and a 4 dp divider underneath.
 */
export function ScreenHeader({ options, route, back, navigation }: NativeStackHeaderProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const title = options.title ?? route.name;

  return (
    <View style={{ paddingTop: insets.top, backgroundColor: colors.background }}>
      <View style={styles.row}>
        {back ? (
          <Pressable
            onPress={navigation.goBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={spacing.tight}
            style={styles.backButton}
          >
            <Icon name="back" color={colors.textSecondary} />
          </Pressable>
        ) : null}
        <Text style={[typography.screenTitle, { color: colors.text }]} accessibilityRole="header">
          {title}
        </Text>
      </View>
      <View style={[styles.divider, { backgroundColor: colors.textSecondary }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: minTouch + spacing.edge,
    paddingHorizontal: spacing.edge,
    gap: spacing.iconGap,
  },
  backButton: {
    width: minTouch,
    height: minTouch,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -spacing.control,
  },
  divider: {
    height: spacing.tight,
  },
});
