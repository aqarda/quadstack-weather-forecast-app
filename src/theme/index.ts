/**
 * SkyCast design
 */
import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { useColorScheme, type TextStyle } from "react-native";

const light = {
  background: "#F1F5FA", // Screen background
  surface: "#FFFFFF", // Cards and text fields
  text: "#152A43", // Main text
  textSecondary: "#465971", // Secondary text
  primary: "#174EA6", // Main button and focus
  onPrimary: "#FFFFFF", // Text on main button
  border: "#718198", // Text field border
  error: "#A32626",
  warning: "#794600",
};

const dark: typeof light = {
  background: "#101C2D",
  surface: "#1D3047",
  text: "#F4F7FC",
  textSecondary: "#BAC9DB",
  primary: "#A8C7FF",
  onPrimary: "#102747",
  border: "#93A6BF",
  error: "#FFB4AB",
  warning: "#FFD166",
};

export const colors = { light, dark };
export type ThemeColors = typeof light;

/** Roboto is Android's system font, so no fontFamily is needed. Sizes are in sp. */
export const typography = {
  currentTemp: { fontSize: 48, lineHeight: 56, fontWeight: "700" },
  screenTitle: { fontSize: 24, lineHeight: 32, fontWeight: "700" },
  sectionHeading: { fontSize: 20, lineHeight: 28, fontWeight: "500" },
  body: { fontSize: 16, lineHeight: 24, fontWeight: "400" },
  label: { fontSize: 16, lineHeight: 24, fontWeight: "500" },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: "500" },
} satisfies Record<string, TextStyle>;

/** Spacing in dp. */
export const spacing = {
  tight: 4, // between closely related items
  iconGap: 8, // between an icon and its label
  control: 12, // padding inside buttons and fields
  edge: 16, // screen margins and padding inside cards
  section: 24, // between sections
};

export const radius = {
  control: 8, // buttons and text fields
  card: 16,
};

export const iconSize = { small: 24, large: 48 };

export const minTouch = 48;

/** Colours for the phone's current light or dark setting. */
export function useThemeColors(): ThemeColors {
  return useColorScheme() === "dark" ? dark : light;
}

export const tabBarHeight = 65;
export function useNavigationTheme(): Theme {
  const isDark = useColorScheme() === "dark";
  const palette = isDark ? dark : light;
  const base = isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.primary,
      background: palette.background,
      card: palette.surface,
      text: palette.text,
      border: palette.border,
      notification: palette.error,
    },
  };
}
