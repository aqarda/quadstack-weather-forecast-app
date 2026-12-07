import { Image } from "expo-image";

import { iconSize } from "@/theme";

/** Outline icons from assets/interface (Ionicons, MIT). */
const icons = {
  brand: require("@/assets/brand/skycast-mark.svg"),
  eye: require("@/assets/interface/eye.svg"),
  "eye-off": require("@/assets/interface/eye-off.svg"),
  mail: require("@/assets/interface/mail.svg"),
  "alert-circle": require("@/assets/interface/alert-circle-outline.svg"),
  // Filled version for the big error icon in home-06 and search-05.
  "alert-circle-filled": require("@/assets/interface/alert-circle.svg"),
  back: require("@/assets/interface/return-up-back-outline.svg"),
  bookmark: require("@/assets/interface/bookmark-outline.svg"),
  // Filled version for a city that is already saved.
  "bookmark-filled": require("@/assets/interface/bookmark.svg"),
  close: require("@/assets/interface/close-outline.svg"),
  home: require("@/assets/interface/home-outline.svg"),
  location: require("@/assets/interface/location-outline.svg"),
  navigate: require("@/assets/interface/navigate-outline.svg"),
  // No internet (home-05, search-06). Ionicons has no crossed-out globe, so we use this one.
  offline: require("@/assets/interface/cloud-offline-outline.svg"),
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
