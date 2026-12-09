import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { StyleSheet, View } from "react-native";

import { Action, Body, Heading, Page } from "@/components/account-ui";
import { SaveCityButton } from "@/components/save-city-button";
import { useAccount } from "@/state/account";
import { useCityActions } from "@/state/city-actions";
import { useSelectCity, useSelectedCity } from "@/state/selected-city";

export default function LocationsScreen() {
  const { session, ready } = useAccount();
  const { city, startup } = useSelectedCity();
  const selectCity = useSelectCity();

  const { savedList, refreshSavedCities, removeCity, saving } =
    useCityActions();

  useFocusEffect(
    useCallback(() => {
      refreshSavedCities();
    }, [refreshSavedCities]),
  );

  return (
    <Page>
      <Heading>Current city</Heading>

      {startup === "ready" ? (
        <>
          <Body>
            {[city.name, city.region, city.country].filter(Boolean).join(", ")}
          </Body>

          <SaveCityButton city={city} origin="/locations" />
        </>
      ) : (
        <Body>
          {startup === "loading"
            ? "Finding your city…"
            : "Choose a city to see its weather."}
        </Body>
      )}

      <Action
        secondary
        label="Search for a city"
        onPress={() => router.push("/locations/city-search")}
      />

      <Heading>Saved cities</Heading>

      {!ready ? (
        <Body>Loading account…</Body>
      ) : !session ? (
        <Body>Sign in to keep your saved cities across devices.</Body>
      ) : !savedList ? (
        <Body>Loading saved cities…</Body>
      ) : savedList.error !== undefined ? (
        <>
          <Body>{savedList.error}</Body>

          <Action label="Try again" onPress={refreshSavedCities} />
        </>
      ) : savedList.cities.length === 0 ? (
        <Body>
          No saved cities yet. Save your current city or a search result.
        </Body>
      ) : (
        savedList.cities.map((saved) => (
          <View
            key={`${saved.latitude},${saved.longitude}`}
            style={styles.cityRow}
          >
            <View style={styles.cityButton}>
              <Action
                secondary
                label={[saved.name, saved.region, saved.country]
                  .filter(Boolean)
                  .join(", ")}
                onPress={() => selectCity(saved)}
              />
            </View>

            <Action
              secondary
              label="Remove"
              onPress={() => {
                if (!saving) {
                  void removeCity(saved);
                }
              }}
            />
          </View>
        ))
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  cityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  cityButton: {
    flex: 1,
  },
});
