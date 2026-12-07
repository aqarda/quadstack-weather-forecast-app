import { Redirect, router, useLocalSearchParams } from "expo-router";

import { Action, Body, Brand, Page } from "@/components/account-ui";
import { useAccount } from "@/state/account";

export default function CheckEmailScreen() {
  const { email, pendingCity, origin, searchName } = useLocalSearchParams<{
    email?: string;
    pendingCity?: string;
    origin?: string;
    searchName?: string;
  }>();

  const { session, ready } = useAccount();
  if (session) return <Redirect href="/settings" />;

  function goToSignIn() {
    router.replace({
      pathname: "/settings/sign-in",
      params: {
        ...(email ? { email } : {}),
        ...(pendingCity ? { pendingCity } : {}),
        ...(origin ? { origin } : {}),
        ...(searchName ? { searchName } : {}),
      },
    });
  }

  return (
    <Page>
      <Brand icon="mail" />
      <Body>
        Open the confirmation email{ready && email ? ` sent to ${email}` : ""}{" "}
        and tap the link. Then return to SkyCast and sign in with your password.
      </Body>
      <Action label="Go to sign in" onPress={goToSignIn} />
    </Page>
  );
}
