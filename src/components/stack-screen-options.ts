import type { NativeStackNavigationOptions } from "expo-router";
import { createElement } from "react";

import { ScreenHeader } from "@/components/screen-header";
import type { ThemeColors } from "@/theme";

/** Shared options for the stack inside each tab. */
export function stackScreenOptions(colors: ThemeColors): NativeStackNavigationOptions {
  return {
    header: (props) => createElement(ScreenHeader, props),
    contentStyle: { backgroundColor: colors.background },
  };
}
