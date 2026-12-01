import type { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { iconSize, minTouch, spacing, tabBarHeight, typography, useThemeColors } from "@/theme";

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

const INDICATOR_WIDTH = 32;
const INDICATOR_HEIGHT = 3;
export function TabBar({ state, descriptors, navigation, insets }: TabBarProps) {
  const colors = useThemeColors();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          backgroundColor: colors.surface,
          height: tabBarHeight + insets.bottom,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const color = focused ? colors.primary : colors.textSecondary;
        const label = options.title ?? route.name;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          // Tapping the tab you're already on is handled by its stack (it goes back to the first screen).
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={() => navigation.emit({ type: "tabLongPress", target: route.key })}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={styles.item}
          >
            <View
              style={[
                styles.indicator,
                { backgroundColor: focused ? colors.primary : "transparent" },
              ]}
            />
            {options.tabBarIcon?.({ focused, color, size: iconSize.small })}
            <Text
              numberOfLines={1}
              style={[
                typography.caption,
                {
                  color,
                  fontWeight: focused
                    ? typography.screenTitle.fontWeight
                    : typography.caption.fontWeight,
                },
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
  },
  item: {
    flex: 1,
    alignItems: "center",
    minHeight: minTouch,
    gap: spacing.tight,
  },
  indicator: {
    width: INDICATOR_WIDTH,
    height: INDICATOR_HEIGHT,
    borderBottomLeftRadius: INDICATOR_HEIGHT,
    borderBottomRightRadius: INDICATOR_HEIGHT,
    marginBottom: spacing.iconGap,
  },
});
