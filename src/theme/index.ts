import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { useSyncExternalStore } from "react";
import { Appearance, type TextStyle } from "react-native";

const light = {
  background: "#F1F5FA",
  surface: "#FFFFFF",
  text: "#152A43",
  textSecondary: "#465971",
  primary: "#174EA6",
  onPrimary: "#FFFFFF",
  border: "#718198",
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

export const typography = {
  currentTemp: { fontSize: 48, lineHeight: 56, fontWeight: "700" },
  screenTitle: { fontSize: 24, lineHeight: 32, fontWeight: "700" },
  sectionHeading: { fontSize: 20, lineHeight: 28, fontWeight: "500" },
  body: { fontSize: 16, lineHeight: 24, fontWeight: "400" },
  label: { fontSize: 16, lineHeight: 24, fontWeight: "500" },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: "500" },
} satisfies Record<string, TextStyle>;

export const spacing = {
  tight: 4,
  iconGap: 8,
  control: 12,
  edge: 16,
  section: 24,
};

export const radius = { control: 8, card: 16 };
export const iconSize = { small: 24, large: 48 };
export const minTouch = 48;
export const tabBarHeight = 65;

function listenForThemeChange(notify: () => void) {
  const subscription = Appearance.addChangeListener(notify);
  return () => subscription.remove();
}

const serverTheme = () => "light" as const;

function useDarkMode() {
  return (
    useSyncExternalStore(
      listenForThemeChange,
      Appearance.getColorScheme,
      serverTheme,
    ) === "dark"
  );
}

export function useThemeColors(): ThemeColors {
  return useDarkMode() ? dark : light;
}

export function useNavigationTheme(): Theme {
  const isDark = useDarkMode();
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
