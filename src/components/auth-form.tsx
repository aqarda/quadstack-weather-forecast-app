import type { Session } from "@supabase/supabase-js";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";

import { saveCity } from "@/api/saved-cities";
import { accountError, getClient } from "@/api/supabase";
import {
    Action,
    Body,
    Brand,
    Field,
    MessageBar,
    Page,
} from "@/components/account-ui";
import { useAccount } from "@/state/account";
import { useCityActions } from "@/state/city-actions";
import { parseCity, useSelectedCity } from "@/state/selected-city";

type Mode = "sign-in" | "register";
type FieldErrors = { email?: string; password?: string; confirm?: string };

export function AuthForm({ mode }: { mode: Mode }) {
  const params = useLocalSearchParams<{
    email?: string;
    pendingCity?: string;
    origin?: string;
    searchName?: string;
  }>();

  const [email, setEmail] = useState(params.email ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  const { session, ready, notify } = useAccount();
  const { refreshSavedCities } = useCityActions();
  const { setCity } = useSelectedCity();

  const registering = mode === "register";
  const address = email.trim();

  const origin =
    params.origin === "/locations" ||
    params.origin === "/locations/search-results"
      ? params.origin
      : "/";

  const nextParams = {
    email: address,
    ...(params.searchName ? { searchName: params.searchName } : {}),
    ...(params.pendingCity ? { pendingCity: params.pendingCity, origin } : {}),
  };

  async function finish(signedIn: Session) {
    if (!params.pendingCity) {
      notify(registering ? "Account ready." : "Signed in.");
      router.dismissTo("/settings");
      return;
    }

    const city = parseCity(params.pendingCity);

    try {
      if (!city) throw new Error("Select the city again.");
      if (origin === "/") setCity(city);
      notify(await saveCity(city, signedIn.user.id));
      refreshSavedCities();
    } catch (error) {
      notify(
        `Signed in. Couldn't save the city. ${accountError(error)} Tap Save city to retry.`,
      );
    }

    router.dismissTo("/settings");

    if (origin === "/locations/search-results") {
      router.navigate({
        pathname: origin,
        params: { name: params.searchName ?? city?.name ?? "" },
      });
    } else {
      router.navigate(origin);
    }
  }

  async function submit() {
    if (submitting.current) return;

    const next: FieldErrors = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      next.email = "Enter a valid email address.";
    }

    if (!password) {
      next.password = "Enter your password.";
    } else if (registering && password.length < 8) {
      next.password = "Use at least 8 characters.";
    }

    if (registering && (!confirm || confirm !== password)) {
      next.confirm = "Enter the same password in both fields.";
    }

    setErrors(next);
    setMessage("");
    if (Object.keys(next).length) return;

    submitting.current = true;
    setBusy(true);

    try {
      const auth = getClient().auth;
      const credentials = { email: address, password };

      if (registering) {
        const { data, error } = await auth.signUp(credentials);
        if (error) throw error;

        if (data.session) {
          await finish(data.session);
        } else {
          router.replace({
            pathname: "/settings/check-email",
            params: nextParams,
          });
        }
      } else {
        const { data, error } = await auth.signInWithPassword(credentials);
        if (error) throw error;
        await finish(data.session);
      }
    } catch (error) {
      setMessage(accountError(error));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  if (session && !busy) return <Redirect href="/settings" />;

  return (
    <Page>
      <Brand />
      <Body>
        {registering
          ? "Create an account to save your cities."
          : "Welcome back. Sign in to SkyCast."}
      </Body>

      <Field
        label="Email address"
        value={email}
        onChangeText={setEmail}
        autoComplete="email"
        keyboardType="email-address"
        editable={!busy}
        error={errors.email}
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete={registering ? "new-password" : "current-password"}
        editable={!busy}
        error={errors.password}
      />

      {registering && (
        <Field
          label="Confirm password"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          autoComplete="new-password"
          editable={!busy}
          error={errors.confirm}
        />
      )}

      {message ? (
        <MessageBar text={message} onClose={() => setMessage("")} />
      ) : null}

      <Action
        label={
          busy ? "Please wait…" : registering ? "Create account" : "Sign in"
        }
        onPress={submit}
        disabled={busy || !ready}
      />
      <Action
        secondary
        label={registering ? "Go to sign in" : "Register"}
        disabled={busy}
        onPress={() =>
          router.replace({
            pathname: registering ? "/settings/sign-in" : "/settings/register",
            params: nextParams,
          })
        }
      />
    </Page>
  );
}
