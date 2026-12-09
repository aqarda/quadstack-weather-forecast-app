import type { Session } from "@supabase/supabase-js";
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useSyncExternalStore,
    type ReactNode,
} from "react";
import { AppState, Platform, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "@/api/supabase";
import { MessageBar } from "@/components/account-ui";

type AuthSnapshot = {
  session: Session | null;
  ready: boolean;
};

type AccountState = AuthSnapshot & {
  notify: (text: string) => void;
};

const loading: AuthSnapshot = { session: null, ready: false };
const guest: AuthSnapshot = { session: null, ready: true };
let current = loading;

const AccountContext = createContext<AccountState | null>(null);

function subscribe(listener: () => void) {
  if (!supabase) return () => {};

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    current = { session, ready: true };
    listener();
  });

  return () => data.subscription.unsubscribe();
}

const getSnapshot = () => (supabase ? current : guest);
const getServerSnapshot = () => loading;

export function AccountProvider({ children }: { children: ReactNode }) {
  const auth = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const client = supabase;
    if (!client || Platform.OS === "web") return;

    const refresh = (state: string) => {
      if (state === "active") void client.auth.startAutoRefresh();
      else void client.auth.stopAutoRefresh();
    };

    refresh(AppState.currentState ?? "unknown");
    const listener = AppState.addEventListener("change", refresh);

    return () => {
      listener.remove();
      void client.auth.stopAutoRefresh();
    };
  }, []);

  return (
    <AccountContext.Provider value={{ ...auth, notify: setMessage }}>
      <View style={{ flex: 1 }}>
        {children}
        {message ? (
          <SafeAreaView edges={["bottom"]}>
            <MessageBar text={message} onClose={() => setMessage("")} />
          </SafeAreaView>
        ) : null}
      </View>
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const value = useContext(AccountContext);
  if (!value) throw new Error("useAccount requires AccountProvider");
  return value;
}
