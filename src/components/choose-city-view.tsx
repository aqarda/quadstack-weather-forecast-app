import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AppState, Linking, Platform, StyleSheet, View } from "react-native";

import { MessageView } from "@/components/state-views";
import { useMyLocation } from "@/location/use-my-location";

export function ChooseCityView() {
  const returningFromSettings = useRef(false);
  const { locate, locating } = useMyLocation();
  const [problem, setProblem] = useState<"off" | "failed">("off");

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active" || !returningFromSettings.current) return;
      returningFromSettings.current = false;
      void locate(false);
    });

    return () => subscription.remove();
  }, [locate]);

  async function turnOnLocation() {
    const result = await locate();

    if (result.status === "denied") {
      setProblem("off");

      if (!result.canAskAgain && Platform.OS !== "web") {
        returningFromSettings.current = true;
        await Linking.openSettings().catch(() => {
          returningFromSettings.current = false;
        });
      }
    } else if (result.status === "failed") {
      setProblem("failed");
    }
  }

  return (
    <View style={styles.screen}>
      <MessageView
        icon="location"
        title="Choose a City"
        message={
          problem === "failed"
            ? "We couldn't find your location. Search for a city to see its weather."
            : "Location access is off. Search for a city to see its weather."
        }
        action={{
          label: "Search for a city",
          icon: "search",
          onPress: () =>
            router.navigate("/locations/city-search", { withAnchor: true }),
        }}
        link={{
          label: locating
            ? "Getting location..."
            : problem === "failed"
              ? "Try location again"
              : "Turn on location",
          onPress: () => {
            if (!locating) turnOnLocation();
          },
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
