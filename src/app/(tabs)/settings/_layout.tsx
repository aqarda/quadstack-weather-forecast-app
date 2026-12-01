import { Stack } from "expo-router";

import { stackScreenOptions } from "@/components/stack-screen-options";
import { useThemeColors } from "@/theme";

export const unstable_settings = { anchor: "index" };

export default function SettingsStackLayout() {
  const colors = useThemeColors();

  return (
    <Stack screenOptions={stackScreenOptions(colors)}>
      <Stack.Screen name="index" options={{ title: "Settings" }} />
      <Stack.Screen name="sign-in" options={{ title: "Sign in" }} />
      <Stack.Screen name="register" options={{ title: "Register" }} />
      <Stack.Screen name="check-email" options={{ title: "Check your email" }} />
      <Stack.Screen name="account" options={{ title: "Account" }} />
      <Stack.Screen name="about" options={{ title: "About" }} />
    </Stack>
  );
}
