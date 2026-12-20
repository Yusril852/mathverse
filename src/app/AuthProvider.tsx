import { useEffect, useState, type ReactNode } from "react";
import { isAdminIdentity } from "@/auth/identity";
import { consumeRedirectResult, onAuthChange } from "@/firebase/auth";
import { errorMessage } from "@/services/errors";
import { subscribeProfile } from "@/services/profile";
import { ensureAdminProfile } from "@/services/users";
import { AuthContext, type AuthState } from "./authContext";

const INITIAL: AuthState = {
  user: null,
  profile: null,
  isAdmin: false,
  loading: true,
  notice: null,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(INITIAL);

  useEffect(() => {
    let unsubProfile: (() => void) | undefined;
    consumeRedirectResult().catch((e) => setState((s) => ({ ...s, notice: errorMessage(e) })));

    const unsubAuth = onAuthChange((user) => {
      unsubProfile?.();
      unsubProfile = undefined;
      if (!user) {
        setState((s) => ({ ...INITIAL, loading: false, notice: s.notice }));
        return;
      }
      const isAdmin = isAdminIdentity(user.email, user.emailVerified);
      setState({ user, profile: null, isAdmin, loading: true, notice: null });
      unsubProfile = subscribeProfile(
        user.uid,
        (profile) => {
          setState({ user, profile, isAdmin, loading: false, notice: null });
          if (!profile && isAdmin)
            void ensureAdminProfile(user).catch((e) =>
              setState((s) => ({ ...s, notice: errorMessage(e) })),
            );
        },
        (e) => setState({ user, profile: null, isAdmin, loading: false, notice: errorMessage(e) }),
      );
    });
    return () => {
      unsubProfile?.();
      unsubAuth();
    };
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
