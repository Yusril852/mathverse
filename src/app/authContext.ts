import type { User } from "firebase/auth";
import { createContext, useContext } from "react";
import type { UserProfile } from "@/types";

export interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  /** Email Google terverifikasi = master admin. */
  isAdmin: boolean;
  loading: boolean;
  notice: string | null;
}

export const AuthContext = createContext<AuthState>({
  user: null,
  profile: null,
  isAdmin: false,
  loading: true,
  notice: null,
});

export const useAuth = () => useContext(AuthContext);
