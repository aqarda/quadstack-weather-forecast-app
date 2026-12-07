import { Redirect, router } from "expo-router";
import { useState } from "react";

import { accountError, getClient } from "@/api/supabase";
import { Action, Body, ConfirmDialog, Page } from "@/components/account-ui";
import { useAccount } from "@/state/account";

export default function AccountScreen() {
  const { session, ready, notify } = useAccount();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setConfirm(false);
    setBusy(true);

    try {
      const { error } = await getClient().auth.signOut({ scope: "local" });
      if (error) throw error;

      notify("Signed out on this device.");
      router.dismissTo("/settings");
    } catch (error) {
      notify(accountError(error));
    } finally {
      setBusy(false);
    }
  }

  if (!ready) {
    return (
      <Page>
        <Body>Loading account…</Body>
      </Page>
    );
  }

  if (!session) return <Redirect href="/settings" />;

  return (
    <Page>
      <Body>Signed in as {session.user.email}</Body>
      <Action
        secondary
        label="View saved cities"
        onPress={() => router.navigate("/locations")}
      />
      <Action
        label={busy ? "Signing out…" : "Sign out"}
        onPress={() => setConfirm(true)}
        disabled={busy}
      />
      <ConfirmDialog
        visible={confirm}
        title="Sign out of SkyCast?"
        message="Your saved cities will be here when you sign in again."
        confirmLabel="Sign out"
        onConfirm={signOut}
        onCancel={() => setConfirm(false)}
      />
    </Page>
  );
}
