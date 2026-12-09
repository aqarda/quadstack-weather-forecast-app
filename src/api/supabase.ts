import "@/state/install-storage";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

// Expo puts these public settings into the app when it builds the bundle.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const key =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  process.env.EXPO_PUBLIC_SUPABASE_KEY?.trim();

// Create one Supabase client so screens can share the same sign-in session.
function connect() {
  if (Platform.OS === "web" && typeof window === "undefined") {
    return { client: null, issue: "Open SkyCast in your browser to sign in." };
  }
  if (!url || !key) {
    const missing = [];
    if (!url) missing.push("EXPO_PUBLIC_SUPABASE_URL");
    if (!key) missing.push("EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
    return {
      client: null,
      issue: `Expo didn't load ${missing.join(" and ")}. Check .env.local beside package.json and restart Expo.`,
    };
  }

  try {
    const client = createClient(url, key, {
      auth: {
        // On web the SDK checks browser storage and can keep the session in memory.
        // Phones use the SQLite storage installed above.
        storage: Platform.OS === "web" ? undefined : globalThis.localStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
    return { client, issue: "" };
  } catch (error) {
    // Give a useful setup message without showing values from the environment.
    const invalidUrl =
      error instanceof Error && /supabaseurl|invalid url/i.test(error.message);
    return {
      client: null,
      issue: invalidUrl
        ? "EXPO_PUBLIC_SUPABASE_URL is invalid. Copy the Project URL from your team's Supabase Connect dialog."
        : "Expo loaded the Supabase URL and public key, but the sign-in client could not start.",
    };
  }
}

const connection = connect();
export const supabase = connection.client;

export function getClient() {
  if (!supabase) throw new Error(connection.issue);
  return supabase;
}

// Turn common connection and sign-in errors into messages the app can show.
export function accountError(error: unknown) {
  const message =
    error && typeof error === "object" && "message" in error
      ? String(error.message)
      : "Something went wrong. Please try again.";
  const code =
    error && typeof error === "object" && "code" in error ? error.code : "";
  if (/network|fetch|offline|timeout|timed out|connection/i.test(message)) {
    return "Can't connect. Check your internet connection and try again.";
  }
  if (code === "invalid_credentials")
    return "The email or password is incorrect. Try again.";
  if (code === "email_not_confirmed")
    return "Confirm your email using the link in your inbox, then sign in.";
  if (code === "user_already_exists" || code === "email_exists")
    return "This email already has an account. Go to sign in.";
  return message;
}
