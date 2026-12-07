import { useState, type ReactNode } from "react";
import {
    Modal,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
    type TextInputProps,
} from "react-native";

import { Icon } from "@/components/icon";
import {
    iconSize,
    minTouch,
    radius,
    spacing,
    typography,
    useThemeColors,
} from "@/theme";

export function Page({ children }: { children: ReactNode }) {
  const colors = useThemeColors();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: spacing.edge,
        gap: spacing.control,
        alignSelf: "center",
        width: "100%",
        maxWidth: 560,
      }}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export function Body({ children }: { children: ReactNode }) {
  const colors = useThemeColors();
  return (
    <Text style={[typography.body, { color: colors.text }]}>{children}</Text>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  const colors = useThemeColors();

  return (
    <Text
      accessibilityRole="header"
      style={[typography.sectionHeading, { color: colors.text }]}
    >
      {children}
    </Text>
  );
}

export function Brand({ icon = "brand" }: { icon?: "brand" | "mail" }) {
  const colors = useThemeColors();

  return (
    <View
      style={{
        flexDirection: "row",
        gap: spacing.iconGap,
        alignItems: "center",
      }}
    >
      <Icon name={icon} color={colors.primary} size={iconSize.large} />
      <Heading>SkyCast</Heading>
    </View>
  );
}

export function Action({
  label,
  onPress,
  disabled = false,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  const colors = useThemeColors();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: minTouch,
        justifyContent: "center",
        alignItems: "center",
        padding: spacing.control,
        borderRadius: radius.control,
        backgroundColor: secondary ? colors.surface : colors.primary,
        borderWidth: secondary ? 1 : 0,
        borderColor: colors.border,
        opacity: disabled || pressed ? 0.65 : 1,
      })}
    >
      <Text
        style={[
          typography.label,
          { color: secondary ? colors.primary : colors.onPrimary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  error,
  secureTextEntry,
  ...input
}: TextInputProps & { label: string; error?: string }) {
  const colors = useThemeColors();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ gap: spacing.tight }}>
      <Body>{label}</Body>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: colors.surface,
          borderColor: error
            ? colors.error
            : focused
              ? colors.primary
              : colors.border,
          borderWidth: focused ? 2 : 1,
          borderRadius: radius.control,
        }}
      >
        <TextInput
          {...input}
          accessibilityLabel={label}
          accessibilityHint={error}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry={secureTextEntry && !visible}
          onFocus={(event) => {
            setFocused(true);
            input.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            input.onBlur?.(event);
          }}
          style={[
            typography.body,
            {
              flex: 1,
              minWidth: 0,
              minHeight: minTouch,
              paddingHorizontal: spacing.control,
              color: colors.text,
            },
          ]}
        />
        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            onPress={() => setVisible((previous) => !previous)}
            style={{
              width: minTouch,
              minHeight: minTouch,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon
              name={visible ? "eye-off" : "eye"}
              color={colors.textSecondary}
            />
          </Pressable>
        )}
      </View>

      {error && (
        <Text
          accessibilityRole="alert"
          style={[typography.body, { color: colors.error }]}
        >
          {error}
        </Text>
      )}
    </View>
  );
}

export function MessageBar({
  text,
  onClose,
}: {
  text: string;
  onClose: () => void;
}) {
  const colors = useThemeColors();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        padding: spacing.control,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.iconGap,
      }}
    >
      <Text
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[typography.body, { color: colors.text, flex: 1 }]}
      >
        {text}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onClose}
        style={{ minHeight: minTouch, justifyContent: "center" }}
      >
        <Text style={[typography.label, { color: colors.primary }]}>
          Dismiss
        </Text>
      </Pressable>
    </View>
  );
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  cancelLabel = "Cancel",
  alternative,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  cancelLabel?: string;
  alternative?: { label: string; onPress: () => void };
}) {
  const colors = useThemeColors();
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: spacing.section,
          backgroundColor: "rgba(0,0,0,0.5)",
        }}
      >
        <View
          accessibilityViewIsModal
          style={{
            padding: spacing.edge,
            gap: spacing.control,
            borderRadius: radius.card,
            width: "100%",
            maxWidth: 440,
            backgroundColor: colors.surface,
          }}
        >
          <Heading>{title}</Heading>
          <Body>{message}</Body>
          <Action label={confirmLabel} onPress={onConfirm} />
          {alternative && <Action secondary {...alternative} />}
          <Action secondary label={cancelLabel} onPress={onCancel} />
        </View>
      </View>
    </Modal>
  );
}
