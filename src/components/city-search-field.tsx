import { useState, type Ref } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance, type TextInputProps } from "react-native";

import { Icon } from "@/components/icon";
import { minTouch, radius, spacing, typography, useThemeColors } from "@/theme";

type Props = Omit<TextInputProps, "style" | "value" | "onChangeText"> & {
  value: string;
  onChangeText: (text: string) => void;
  /** Grey hint under the field. */
  helper: string;
  /** Red message that replaces the hint. */
  error?: string;
  ref?: Ref<TextInputInstance>;
};

export function CitySearchField({ value, onChangeText, helper, error, ref, ...inputProps }: Props) {
  const colors = useThemeColors();
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error);
  const accent = hasError ? colors.error : focused ? colors.primary : colors.border;

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.box,
          {
            backgroundColor: colors.surface,
            borderColor: accent,
            // 2 dp outline on the active field, from our design standards.
            borderWidth: hasError || focused ? 2 : 1,
          },
        ]}
      >
        <View style={styles.text}>
          <Text
            style={[
              typography.caption,
              { color: hasError ? colors.error : focused ? colors.primary : colors.textSecondary },
            ]}
          >
            City Name
          </Text>
          <TextInput
            ref={ref}
            {...inputProps}
            value={value}
            onChangeText={onChangeText}
            accessibilityLabel="City name"
            accessibilityHint={error ?? helper}
            placeholderTextColor={colors.textSecondary}
            selectionColor={colors.primary}
            onFocus={(e) => {
              setFocused(true);
              inputProps.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              inputProps.onBlur?.(e);
            }}
            style={[typography.body, styles.input, { color: colors.text }]}
          />
        </View>
        {value.length > 0 ? (
          <Pressable
            onPress={() => onChangeText("")}
            accessibilityRole="button"
            accessibilityLabel="Clear city name"
            style={styles.clear}
          >
            <Icon name="close" color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      <Text
        style={[
          typography.caption,
          styles.helper,
          { color: hasError ? colors.error : colors.textSecondary },
        ]}
        accessibilityLiveRegion="polite"
      >
        {error ?? helper}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.tight,
  },
  box: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.control,
    paddingLeft: spacing.control,
    minHeight: minTouch + spacing.iconGap,
  },
  text: {
    flex: 1,
    paddingVertical: spacing.tight,
  },
  input: {
    padding: 0,
  },
  clear: {
    width: minTouch,
    height: minTouch,
    alignItems: "center",
    justifyContent: "center",
  },
  helper: {
    paddingHorizontal: spacing.tight,
  },
});
