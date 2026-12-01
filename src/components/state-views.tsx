import { Image } from "expo-image";
import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text, View, type DimensionValue } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton, TextButton } from "@/components/button";
import { Icon, type IconName } from "@/components/icon";
import { iconSize, radius, spacing, typography, useThemeColors } from "@/theme";

type Action = { label: string; onPress: () => void; icon?: IconName };

type MessageViewProps = {
  icon: IconName;
  iconColor?: "error" | "primary";
  title: string;
  message: string;
  /** The main button, like "Try it again" or "Search for a city". */
  action?: Action;
  /** The small link under the button, like "Turn on location" or "Change City". */
  link?: Action;
  /** card puts everything in a white card, plain centres it on the screen. */
  variant?: "plain" | "card";
  children?: ReactNode;
};

/** Icon, title, message and buttons in the middle of the screen. */
export function MessageView({
  icon,
  iconColor = "error",
  title,
  message,
  action,
  link,
  variant = "plain",
  children,
}: MessageViewProps) {
  const colors = useThemeColors();

  return (
    <View style={variant === "card" ? styles.cardOuter : styles.plain}>
      <View
        style={[
          styles.content,
          variant === "card" && { backgroundColor: colors.surface, ...styles.card },
        ]}
      >
        <Icon
          name={icon}
          color={iconColor === "error" ? colors.error : colors.primary}
          size={iconSize.large}
        />
        <Text
          style={[typography.label, styles.center, { color: colors.text }]}
          accessibilityRole="header"
        >
          {title}
        </Text>
        <Text style={[typography.body, styles.center, { color: colors.textSecondary }]}>
          {message}
        </Text>
        {action ? (
          <PrimaryButton
            label={action.label}
            icon={action.icon}
            onPress={action.onPress}
            style={styles.action}
          />
        ) : null}
        {link ? <TextButton label={link.label} onPress={link.onPress} /> : null}
        {children}
      </View>
    </View>
  );
}

/** "No internet connection" with "Try it again". */
export function OfflineView({ onRetry }: { onRetry: () => void }) {
  return (
    <MessageView
      icon="offline"
      title="No internet connection"
      message="Check your Wi-Fi or mobile data, then try it again."
      action={{ label: "Try it again", icon: "refresh", onPress: onRetry }}
    />
  );
}

export function LoadingCard({ label }: { label: string }) {
  const colors = useThemeColors();

  return (
    <View style={styles.loadingCard} accessibilityLabel={label} accessibilityRole="progressbar">
      <Text style={[typography.caption, { color: colors.textSecondary }]}>{label}</Text>
      <View style={[styles.spinnerCard, { backgroundColor: colors.surface }]}>
        <ActivityIndicator size="large" color={colors.textSecondary} />
      </View>
    </View>
  );
}

export function SkeletonBlock({
  height,
  width = "100%",
}: {
  height: number;
  width?: DimensionValue;
}) {
  const colors = useThemeColors();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ height, width, borderRadius: radius.card, backgroundColor: colors.surface }}
    />
  );
}

export function StartupLoadingView() {
  const colors = useThemeColors();

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.startup, { backgroundColor: colors.background }]}
      accessible
      accessibilityLabel="Finding your city"
      accessibilityRole="progressbar"
    >
      <View style={styles.brand}>
        <Image
          source={require("@/assets/brand/skycast-mark.svg")}
          tintColor={colors.primary}
          contentFit="contain"
          style={{
            width: iconSize.small + spacing.iconGap,
            height: iconSize.small + spacing.iconGap,
          }}
          accessible={false}
        />
        <Text style={[typography.screenTitle, { color: colors.primary }]}>SkyCast</Text>
      </View>
      <SkeletonBlock height={200} />
      <View style={styles.skeletonRow}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={styles.skeletonHour}>
            <SkeletonBlock height={96} />
          </View>
        ))}
      </View>
      <SkeletonBlock height={160} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  plain: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.section,
  },
  cardOuter: {
    paddingVertical: spacing.edge,
  },
  card: {
    borderRadius: radius.card,
    padding: spacing.section,
  },
  content: {
    alignItems: "center",
    gap: spacing.iconGap,
  },
  center: {
    textAlign: "center",
  },
  action: {
    marginTop: spacing.edge,
  },
  loadingCard: {
    gap: spacing.edge,
  },
  spinnerCard: {
    height: 180,
    borderRadius: radius.card,
    alignItems: "center",
    justifyContent: "center",
  },
  startup: {
    flex: 1,
    paddingHorizontal: spacing.edge,
    gap: spacing.section,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.iconGap,
    paddingTop: spacing.edge,
  },
  skeletonRow: {
    flexDirection: "row",
    gap: spacing.iconGap,
  },
  skeletonHour: {
    flex: 1,
  },
});
