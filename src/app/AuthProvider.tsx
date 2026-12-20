import { useEffect, useState, type ReactNode } from "react";
import { onAuthChange, signOutUser } from "@/firebase/auth";
import { subscribeProfile } from "@/services/profile";
import { AuthContext, type AuthState } from "./authContext";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    loading: true,
    notice: null,
  });

  useEffect(() => {
    let unsubProfile: (() => void) | undefined;
    const unsubAuth = onAuthChange((user) => {
      unsubProfile?.();
      unsubProfile = undefined;
      if (!user) {
        setState((s) => ({ user: null, profile: null, loading: false, notice: s.notice }));
        return;
      }
      setState((s) => ({ ...s, user, loading: true }));
      unsubProfile = subscribeProfile(
        user.uid,
        (profile) => {
          if (profile && !profile.isActive) {
            void signOutUser();
            setState({ user: null, profile: null, loading: false, notice: "Akun dinonaktifkan." });
            return;
          }
          setState({ user, profile, loading: false, notice: null });
        },
        () =>
          setState({ user, profile: null, loading: false, notice: "Profil tidak dapat dibaca." }),
      );
    });
    return () => {
      unsubProfile?.();
      unsubAuth();
    };
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
