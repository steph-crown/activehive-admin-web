import { create } from "zustand";
import { queryClient } from "@/lib/query-client";
import { tokenStorage } from "@/lib/token-storage";

export type AuthUser = {
  id: string;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  status?: string;
  /** Only meaningful for admins; the API gates sensitive admin actions on it. */
  isSuperAdmin?: boolean;
};

type AuthStore = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  setSession: (payload: {
    user: AuthUser;
    token: string;
    refreshToken?: string | null;
  }) => void;
  setTokens: (token: string, refreshToken: string) => void;
  /** Refreshes the signed-in user from the server (profile) without touching tokens. */
  syncUser: (user: AuthUser) => void;
  /** Ends the session only if it still uses the token that was rejected. */
  expireSession: (rejectedToken: string) => void;
  logout: () => void;
};

const signedOut = { user: null, token: null, isAuthenticated: false };

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: tokenStorage.getAccessToken(),
  isAuthenticated: Boolean(tokenStorage.getAccessToken()),
  setSession: ({ user, token, refreshToken }) => {
    queryClient.clear();
    tokenStorage.setTokens(token, refreshToken ?? null);
    set({ user, token, isAuthenticated: true });
  },
  setTokens: (token, refreshToken) => {
    tokenStorage.setTokens(token, refreshToken);
    set({ token, isAuthenticated: true });
  },
  syncUser: (user) => {
    if (!get().isAuthenticated) return;
    set({ user });
  },
  expireSession: (rejectedToken) => {
    if (tokenStorage.getAccessToken() !== rejectedToken) return;
    queryClient.clear();
    tokenStorage.clear();
    set(signedOut);
  },
  logout: () => {
    if (!get().isAuthenticated && !tokenStorage.getAccessToken()) return;
    queryClient.clear();
    tokenStorage.clear();
    set(signedOut);
  },
}));

// Keep other tabs in step when one signs in or out.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== "activehive_token") return;
    if (!event.newValue) {
      queryClient.clear();
      useAuthStore.setState(signedOut);
    } else {
      useAuthStore.setState({ token: event.newValue, isAuthenticated: true });
    }
  });
}
