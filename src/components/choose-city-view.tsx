import { router } from "expo-router";
import { useEffect, useState } from "react";
import { AppState, Linking, StyleSheet, View } from "react-native";

import { MessageView } from "@/components/state-views";
import { locateCurrentCity } from "@/location/current-location";
import { useMyLocation } from "@/location/use-my-location";
import { useSelectedCity } from "@/state/selected-city";
export function ChooseCityView() {
  const { setCity } = useSelectedCity();
  const { locate, locating } = useMyLocation();
  // "failed" means location is allowed but the phone couldn't find where it is.
  const [problem, setProblem] = useState<"off" | "failed">("off");

  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (state) => {
      if (state !== "active") return;
      const result = await locateCurrentCity({ askPermission: false });
      if (result.status === "found") setCity(result.city);
    });
    return () => subscription.remove();
  }, [setCity]);

  async function turnOnLocation() {
    const result = await locate();
    if (result.status === "denied") {
      setProblem("off");
      if (!result.canAskAgain) Linking.openSettings();
    } else if (result.status === "failed") {
      setProblem("failed");
    }
    // "found" sets the city, and Home switches to the weather by itself.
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
          onPress: () => router.navigate("/locations/city-search", { withAnchor: true }),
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
  screen: {
    flex: 1,
  },
});
