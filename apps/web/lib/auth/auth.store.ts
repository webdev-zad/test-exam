"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "SUPER_ADMIN" | "ADMIN" | "STAFF" | "RESIDENT";
  avatar?: string;
}

export interface Barangay {
  id: string;
  name: string;
  code: string;
  city: string;
  province: string;
  logo?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  barangay: Barangay | null;
  isAuthenticated: boolean;
  login: (user: User, tokens: AuthTokens, barangay: Barangay) => void;
  logout: () => void;
  setTokens: (tokens: AuthTokens) => void;
  setUser: (user: User) => void;
  setBarangay: (barangay: Barangay) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      tokens: null,
      barangay: null,
      isAuthenticated: false,
      login: (user, tokens, barangay) => {
        localStorage.setItem("access_token", tokens.accessToken);
        localStorage.setItem("refresh_token", tokens.refreshToken);
        set({
          user,
          tokens,
          barangay,
          isAuthenticated: true,
        });
      },
      logout: () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        set({
          user: null,
          tokens: null,
          barangay: null,
          isAuthenticated: false,
        });
      },
      setTokens: (tokens) => {
        localStorage.setItem("access_token", tokens.accessToken);
        localStorage.setItem("refresh_token", tokens.refreshToken);
        set({ tokens });
      },
      setUser: (user) => set({ user }),
      setBarangay: (barangay) => set({ barangay }),
    }),
    {
      name: "bms-auth",
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        barangay: state.barangay,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
