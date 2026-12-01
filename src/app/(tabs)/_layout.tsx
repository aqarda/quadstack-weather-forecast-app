import { Tabs } from "expo-router";
import type { ColorValue } from "react-native";

import { Icon } from "@/components/icon";
import { TabBar } from "@/components/tab-bar";
import { useThemeColors } from "@/theme";

// Tint colours from our tab bar are hex strings from the theme.
const tint = (color: ColorValue) => color as string;

export default function TabLayout() {
  const colors = useThemeColors();

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <Icon name="home" color={tint(color)} />,
        }}
      />
      <Tabs.Screen
        name="locations"
        options={{
          title: "Locations",
          tabBarIcon: ({ color }) => <Icon name="location" color={tint(color)} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color }) => <Icon name="settings" color={tint(color)} />,
        }}
      />
    </Tabs>
  );
}
