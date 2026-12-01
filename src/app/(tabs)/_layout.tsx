import { Tabs } from "expo-router";
import { Text, type ColorValue } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, type IconName } from "@/components/icon";
import { typography, useThemeColors } from "@/theme";

/** Height of the Figma "Navigation Bar: Horizontal items" component. */
const TAB_BAR_HEIGHT = 65;

function tabIcon(name: IconName) {
  // Tint colours are hex strings from the theme.
  return ({ color }: { color: ColorValue }) => <Icon name={name} color={color as string} />;
}

function tabLabel(label: string) {
  return ({ focused, color }: { focused: boolean; color: ColorValue }) => (
    <Text
      style={[
        typography.caption,
        // Figma marks the selected tab with the action colour and a bold label.
        {
          color,
          fontWeight: focused ? typography.screenTitle.fontWeight : typography.caption.fontWeight,
        },
      ]}
    >
      {label}
    </Text>
  );
}

export default function TabLayout() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingBottom: insets.bottom,
        },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{ title: "Home", tabBarIcon: tabIcon("home"), tabBarLabel: tabLabel("Home") }}
      />
      <Tabs.Screen
        name="locations"
        options={{
          title: "Locations",
          tabBarIcon: tabIcon("location"),
          tabBarLabel: tabLabel("Locations"),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: tabIcon("settings"),
          tabBarLabel: tabLabel("Settings"),
        }}
      />
    </Tabs>
  );
}
