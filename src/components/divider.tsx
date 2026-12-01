import { View } from "react-native";

import { spacing, useThemeColors } from "@/theme";

/**
 * The line from our Figma mockups. We use it under screen headers
 * and between rows inside cards.
 */
export function Divider() {
  const colors = useThemeColors();
  return <View style={{ height: spacing.tight, backgroundColor: colors.textSecondary }} />;
}
