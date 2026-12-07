import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";

import { MIN_SEARCH_LENGTH } from "@/api/geocoding";
import { PrimaryButton } from "@/components/button";
import { CitySearchField } from "@/components/city-search-field";
import { spacing } from "@/theme";

export default function CitySearchScreen() {
  const params = useLocalSearchParams<{ name?: string }>();
  const [name, setName] = useState(params.name ?? "");
  const [error, setError] = useState<string | undefined>();

  function search() {
    const trimmed = name.trim();

    if (trimmed.length < MIN_SEARCH_LENGTH) {
      setError(`Enter a city name (at least ${MIN_SEARCH_LENGTH} letters)`);
      return;
    }

    setError(undefined);
    router.push({
      pathname: "/locations/search-results",
      params: { name: trimmed },
    });
  }

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      keyboardShouldPersistTaps="handled"
    >
      <CitySearchField
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (error && text.trim().length >= MIN_SEARCH_LENGTH)
            setError(undefined);
        }}
        helper={`Type at least ${MIN_SEARCH_LENGTH} letters`}
        error={error}
        autoFocus
        autoCorrect={false}
        autoCapitalize="words"
        autoComplete="off"
        returnKeyType="search"
        onSubmitEditing={search}
      />
      <PrimaryButton label="Search for a city" icon="search" onPress={search} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: spacing.edge,
    gap: spacing.section,
  },
});
