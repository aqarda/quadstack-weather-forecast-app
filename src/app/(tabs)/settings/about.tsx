import Constants from "expo-constants";

import { Body, Brand, Page } from "@/components/account-ui";

export default function AboutScreen() {
  return (
    <Page>
      <Brand />
      <Body>
        Developed by QuadStack · Version{" "}
        {Constants.expoConfig?.version ?? "1.0.0"}
      </Body>
      <Body>
        Check the weather for a city in Celsius or Fahrenheit. Sign in to keep
        your saved cities across devices.
      </Body>
      <Body>Weather data by Open-Meteo.com.</Body>
    </Page>
  );
}
