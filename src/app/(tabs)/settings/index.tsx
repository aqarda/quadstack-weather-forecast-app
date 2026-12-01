import { PlaceholderScreen } from "@/components/placeholder-screen";

export default function SettingsScreen() {
  return (
    <PlaceholderScreen
      figma="settings-01-guest / settings-02-signed-in"
      owner="Member 4"
      links={[
        { label: "Sign in", href: "/settings/sign-in" },
        { label: "Register", href: "/settings/register" },
        { label: "Account", href: "/settings/account" },
        { label: "About", href: "/settings/about" },
      ]}
    />
  );
}
