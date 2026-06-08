import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "./types";
import { apiClient } from "./api";

type AuthResponse = {
  access_token: string;
  // Add other fields as needed
};

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

export const useAuthStore: import("zustand").UseBoundStore<
  import("zustand").StoreApi<AuthState>
> = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      hasHydrated: false,
      login: async (username: string, password: string) => {
        try {
          const response: AuthResponse = await apiClient.login(
            username,
            password
          );
          const token = response.access_token;

          apiClient.setToken(token);

          // Decode JWT to get user info (simplified)
          const payload = JSON.parse(atob(token.split(".")[1]));
          const user: User = {
            id: payload.id,
            username: payload.username,
            role: payload.role,
          };

          set({ user, token, isAuthenticated: true });

          // Clear all cached data when switching users
          if (typeof window !== "undefined") {
            // We'll handle cache clearing in the component that uses this
            window.dispatchEvent(
              new CustomEvent("auth-changed", {
                detail: { type: "login", user },
              })
            );
          }
        } catch (error) {
          throw error;
        }
      },
      logout: () => {
        apiClient.clearToken();
        set({ user: null, token: null, isAuthenticated: false });

        // Clear all cached data on logout
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("auth-changed", { detail: { type: "logout" } })
          );
        }
      },
      setUser: (user: User) => set({ user }),
    }),
    {
      name: "auth-storage",
      // Add onRehydrateStorage to set a hydrated flag
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.hasHydrated = true;
        }
      },
    }
  )
) as typeof useAuthStore & { hasHydrated?: boolean };

// Selector for hydration status
export const useAuthHydrated = () =>
  useAuthStore((state: AuthState) =>
    typeof window === "undefined"
      ? true // Always hydrated on server
      : state.hasHydrated
  );
