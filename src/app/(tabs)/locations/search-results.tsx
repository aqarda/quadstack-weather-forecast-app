import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/components/button";
import { CityRow } from "@/components/city-row";
import {
  LoadingCard,
  MessageView,
  OfflineView,
} from "@/components/state-views";
import { useCitySearch } from "@/search/use-city-search";
import { useCityActions } from "@/state/city-actions";
import { useSelectCity } from "@/state/selected-city";
import { radius, spacing, typography, useThemeColors } from "@/theme";

export default function SearchResultsScreen() {
  const colors = useThemeColors();
  const { name = "" } = useLocalSearchParams<{ name?: string }>();
  const search = useCitySearch(name);
  const selectCity = useSelectCity();
  const { saveCity, isSaved } = useCityActions();

  const searchAgain = () =>
    router.dismissTo({
      pathname: "/locations/city-search",
      params: { name },
    });

  if (search.status === "loading") {
    return (
      <View style={styles.page}>
        <LoadingCard label="Searching..." />
      </View>
    );
  }

  if (search.status === "error") {
    return search.error.kind === "offline" ? (
      <OfflineView onRetry={search.retry} />
    ) : (
      <MessageView
        icon="alert-circle-filled"
        title="Search unavailable"
        message="SkyCast couldn't search for cities right now. Try it again in a moment."
        action={{
          label: "Try it again",
          icon: "refresh",
          onPress: search.retry,
        }}
      />
    );
  }

  if (search.results.length === 0) {
    return (
      <MessageView
        icon="alert-circle-filled"
        title="No cities found"
        message={`Nothing matches "${name}". Check the spelling, or try a nearby larger city.`}
        action={{
          label: "Search for a city",
          icon: "search",
          onPress: searchAgain,
        }}
      />
    );
  }

  const count = search.results.length;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text
        style={[typography.caption, { color: colors.textSecondary }]}
        accessibilityRole="header"
      >
        {count} {count === 1 ? "city" : "cities"} found for &quot;{name}&quot;
      </Text>

      <View style={[styles.list, { backgroundColor: colors.surface }]}>
        {search.results.map((city) => (
          <CityRow
            key={city.id}
            city={city}
            onPress={() => selectCity(city)}
            onSave={() => saveCity(city, "/locations/search-results", name)}
            saved={isSaved(city)}
          />
        ))}
      </View>

      <PrimaryButton
        label="Search for a city"
        icon="search"
        onPress={searchAgain}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: spacing.edge, gap: spacing.edge },
  list: { borderRadius: radius.card, paddingVertical: spacing.tight },
});
