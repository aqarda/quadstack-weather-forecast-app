import { Image } from "expo-image";

import { iconSize } from "@/theme";
import type { WeatherIconName } from "@/weather/conditions";

// Every weather icon from our Figma Foundations page.
const icons: Record<WeatherIconName, number> = {
  sunny: require("@/assets/weather/sunny-outline.svg"),
  moon: require("@/assets/weather/moon-outline.svg"),
  "partly-sunny": require("@/assets/weather/partly-sunny-outline.svg"),
  cloudy: require("@/assets/weather/cloudy-outline.svg"),
  rainy: require("@/assets/weather/rainy-outline.svg"),
  snow: require("@/assets/weather/snow-outline.svg"),
  thunderstorm: require("@/assets/weather/thunderstorm-outline.svg"),
  water: require("@/assets/weather/water-outline.svg"),
};

type Props = {
  name: WeatherIconName;
  color: string;
  /** Use iconSize.large (48) for the current weather and iconSize.small (24) for the hourly and 7 day rows. */
  size?: number;
};

/**
 * Shows a weather icon in one of our theme colours.
 * It's hidden from screen readers because the label next to it like "Light Snow" already says the same thing.
 */
export function WeatherIcon({ name, color, size = iconSize.small }: Props) {
  return (
    <Image
      source={icons[name]}
      tintColor={color}
      contentFit="contain"
      style={{ width: size, height: size }}
      accessible={false}
    />
  );
}
