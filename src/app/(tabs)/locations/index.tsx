import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Alert } from "react-native";

import { Action, Body, Heading, Page } from "@/components/account-ui";
import { LocationWeatherRow } from "@/components/location-weather-row";
import { SaveCityButton } from "@/components/save-city-button";
import { useAccount } from "@/state/account";
import { useCityActions } from "@/state/city-actions";
import { useSelectCity, useSelectedCity } from "@/state/selected-city";

export default function LocationsScreen() {
  const { session, ready } = useAccount();
  const { city, startup } = useSelectedCity();
  const selectCity = useSelectCity();

  const { savedList, refreshSavedCities, removeCity } = useCityActions();

  useFocusEffect(
    useCallback(() => {
      refreshSavedCities();
    }, [refreshSavedCities]),
  );

  function confirmRemove(cityToRemove: typeof city) {
    Alert.alert(
      "Remove saved city?",
      `Are you sure you want to remove ${cityToRemove.name} from your saved cities?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            void removeCity(cityToRemove).catch(() => undefined);
          },
        },
      ],
    );
  }

  return (
    <Page>
      <Heading>Current city</Heading>

      {startup === "ready" ? (
        <>
          <LocationWeatherRow
            city={city}
            current
            onPress={() => selectCity(city)}
          />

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
          <LocationWeatherRow
            key={`${saved.latitude},${saved.longitude}`}
            city={saved}
            onPress={() => selectCity(saved)}
            onRemove={() => confirmRemove(saved)}
          />
        ))
      )}
    </Page>
  );
}
