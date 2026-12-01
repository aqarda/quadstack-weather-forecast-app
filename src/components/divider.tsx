import { View } from "react-native";

import { spacing, useThemeColors } from "@/theme";
/** 
 * Divider
 */
export function Divider() {
  const colors = useThemeColors();
  return <View style={{ height: spacing.tight, backgroundColor: colors.textSecondary }} />;
}
