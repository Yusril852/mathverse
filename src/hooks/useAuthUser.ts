import type { User } from "firebase/auth";
import { useEffect, useState } from "react";
import { onAuthChange } from "@/firebase/auth";

export function useAuthUser(): { user: User | null; loading: boolean } {
  const [state, setState] = useState<{ user: User | null; loading: boolean }>({
    user: null,
    loading: true,
  });
  useEffect(() => onAuthChange((user) => setState({ user, loading: false })), []);
  return state;
}
