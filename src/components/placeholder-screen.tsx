import { Link, type Href } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { minTouch, spacing, typography, useThemeColors } from "@/theme";

type Props = {
  /** Figma frame(s) this screen should match. */
  figma: string;
  /** Team member who builds this screen. */
  owner: string;
  /** Screens this one opens, so navigation can be tested. */
  links?: { label: string; href: Href }[];
  children?: ReactNode;
};

/**
 * Temporary screen body so every route exists and navigation can be tested.
 * Replace it with the real screen.
 */
export function PlaceholderScreen({ figma, owner, links = [], children }: Props) {
  const colors = useThemeColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[typography.body, { color: colors.textSecondary }]}>
        Placeholder. {owner} builds this screen from the Figma frame {figma}.
      </Text>
      {links.map((link) => (
        <Link key={link.label} href={link.href} style={styles.link}>
          <Text style={[typography.label, { color: colors.primary }]}>{link.label}</Text>
        </Link>
      ))}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.edge,
    gap: spacing.tight,
  },
  link: {
    minHeight: minTouch,
    textAlignVertical: "center",
  },
});
