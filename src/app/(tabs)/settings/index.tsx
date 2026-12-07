import Constants from "expo-constants";
import { router } from "expo-router";
import { Switch, Text, View } from "react-native";

import { Action, Body, Heading, Page } from "@/components/account-ui";
import { useAccount } from "@/state/account";
import { useSelectedCity } from "@/state/selected-city";
import { useTemperatureUnit } from "@/state/temperature-unit";
import { minTouch, radius, spacing, typography, useThemeColors } from "@/theme";

function Setting({
  label,
  value,
  enabled,
  onChange,
}: {
  label: string;
  value: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}) {
  const colors = useThemeColors();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.iconGap,
        minHeight: minTouch,
        padding: spacing.edge,
        borderRadius: radius.card,
        backgroundColor: colors.surface,
      }}
    >
      <Text style={[typography.label, { flex: 1, color: colors.text }]}>
        {label}
      </Text>
      <Body>{value}</Body>
      <Switch
        accessibilityLabel={label}
        accessibilityHint={
          label === "Temperature units" ? "On uses Fahrenheit" : undefined
        }
        value={enabled}
        onValueChange={onChange}
        hitSlop={8}
      />
    </View>
  );
}

export default function SettingsScreen() {
  const { session, ready } = useAccount();
  const { unit, setUnit } = useTemperatureUnit();
  const { locationServicesEnabled, setLocationServicesEnabled } =
    useSelectedCity();

  return (
    <Page>
      <Heading>Preferences</Heading>

      <Setting
        label="Temperature units"
        value={unit === "fahrenheit" ? "°F" : "°C"}
        enabled={unit === "fahrenheit"}
        onChange={(f) => setUnit(f ? "fahrenheit" : "celsius")}
      />

      <Setting
        label="Location services"
        value={locationServicesEnabled ? "On" : "Off"}
        enabled={locationServicesEnabled}
        onChange={setLocationServicesEnabled}
      />

      {!locationServicesEnabled && (
        <>
          <Body>Location access is off. Choose your city manually.</Body>
          <Action
            secondary
            label="Search for a city"
            onPress={() =>
              router.navigate("/locations/city-search", { withAnchor: true })
            }
          />
        </>
      )}

      <Heading>Account</Heading>
      {!ready ? (
        <Body>Loading account…</Body>
      ) : session ? (
        <>
          <Body>Signed in as {session.user.email}</Body>
          <Action
            label="Account details"
            onPress={() => router.push("/settings/account")}
          />
        </>
      ) : (
        <>
          <Body>You’re using SkyCast as a guest.</Body>
          <Action
            label="Sign in"
            onPress={() => router.push("/settings/sign-in")}
          />
          <Action
            secondary
            label="Register"
            onPress={() => router.push("/settings/register")}
          />
        </>
      )}

      <Heading>About</Heading>
      <Body>Version {Constants.expoConfig?.version ?? "1.0.0"}</Body>
      <Action
        secondary
        label="About SkyCast"
        onPress={() => router.push("/settings/about")}
      />
    </Page>
  );
}
