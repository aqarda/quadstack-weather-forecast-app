import { Image } from "expo-image";

import { iconSize } from "@/theme";

/** Outline icons from assets/interface (Ionicons, MIT). */
const icons = {
  "alert-circle": require("@/assets/interface/alert-circle-outline.svg"),
  back: require("@/assets/interface/return-up-back-outline.svg"),
  bookmark: require("@/assets/interface/bookmark-outline.svg"),
  home: require("@/assets/interface/home-outline.svg"),
  location: require("@/assets/interface/location-outline.svg"),
  navigate: require("@/assets/interface/navigate-outline.svg"),
  refresh: require("@/assets/interface/refresh-outline.svg"),
  search: require("@/assets/interface/search-outline.svg"),
  settings: require("@/assets/interface/settings-outline.svg"),
};

export type IconName = keyof typeof icons;

type Props = {
  name: IconName;
  color: string;
  size?: number;
};

/** Decorative icon. Give the button around it an accessibilityLabel. */
export function Icon({ name, color, size = iconSize.small }: Props) {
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
