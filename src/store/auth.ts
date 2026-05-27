import { create } from "zustand";
import { api, setTokens, clearTokens, getAccessToken } from "../lib/api";

export type Role = "freelancer" | "client" | "both";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  avatar: string;
  role: Role;
  title?: string;
  hourlyRate?: number;
  location?: string;
  bio?: string;
  rating?: number;
  reviews?: number;
  completedProjects?: number;
  available?: boolean;
  isVerified?: boolean;
};

type AuthState = {
  user: AuthUser | null;
  loading: boolean;
  // Computed helpers for legacy code that reads email/role directly
  email: string | null;
  role: Role;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setRole: (r: Role) => Promise<void>;
  setEmail: (e: string) => void;
  hydrate: () => Promise<void>;
};

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  email: null,
  role: "freelancer",

  login: async (email, password) => {
    set({ loading: true });
    try {
      const data = await api.post<{
        accessToken: string;
        refreshToken: string;
        user: AuthUser;
      }>("/auth/login", { email, password }, { skipAuth: true });
      setTokens(data.accessToken, data.refreshToken);
      set({ user: data.user, email: data.user.email, role: data.user.role, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  register: async (name, email, password) => {
    set({ loading: true });
    try {
      const data = await api.post<{
        accessToken: string;
        refreshToken: string;
        user: AuthUser;
      }>("/auth/register", { name, email, password }, { skipAuth: true });
      setTokens(data.accessToken, data.refreshToken);
      set({ user: data.user, email: data.user.email, role: data.user.role, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // best-effort
    }
    clearTokens();
    set({ user: null, email: null, role: "freelancer" });
  },

  setRole: async (role) => {
    set({ role });
    const { user } = get();
    if (user) {
      try {
        await api.patch("/users/me/role", { role });
        set({ user: { ...user, role } });
      } catch {
        // best-effort — local state already updated
      }
    }
  },

  // Legacy setter — keeps email in sync without an API call
  setEmail: (email) => set({ email }),

  // Called on app boot — re-hydrate from stored token
  hydrate: async () => {
    if (!getAccessToken()) return;
    set({ loading: true });
    try {
      const raw = await api.get<AuthUser & { _id?: string }>("/users/me");
      const user: AuthUser = {
        ...raw,
        id: raw.id ?? raw._id ?? "",
      };
      set({ user, email: user.email, role: user.role, loading: false });
    } catch {
      clearTokens();
      set({ user: null, loading: false });
    }
  },
}));
