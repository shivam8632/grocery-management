"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useGroceryStore } from "@/store/grocery-store";
import type { User } from "@/store/grocery-store";

const SESSION_KEY = "grocery-session";

interface GroceryAuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasHydrated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

const GroceryAuthContext = createContext<GroceryAuthContextType | null>(null);

export function GroceryAuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasHydrated, setHasHydrated] = useState(false);
  const currentUser = useGroceryStore((s) => s.currentUser);
  const login = useGroceryStore((s) => s.login);
  const logout = useGroceryStore((s) => s.logout);
  const setCurrentUser = useGroceryStore((s) => s.setCurrentUser);

  useEffect(() => {
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (raw && !currentUser) {
      try {
        const data = JSON.parse(raw);
        const store = useGroceryStore.getState();
        const fullUser = store.users.find((u) => u.id === data.id || u.email === data.email);
        if (fullUser) {
          setCurrentUser(fullUser);
        } else {
          setCurrentUser({
            id: data.id,
            email: data.email,
            name: data.name,
            role: data.role,
            password: ""
          });
        }
      } catch {
        window.localStorage.removeItem(SESSION_KEY);
      }
    }
  }, [currentUser, setCurrentUser]);

  useEffect(() => {
    const persist = (useGroceryStore as any).persist;
    if (!persist) {
      setHasHydrated(true);
      return;
    }
    if (persist.hasHydrated?.()) {
      setHasHydrated(true);
      return;
    }
    const unsub = persist.onFinishHydration?.(() => setHasHydrated(true));
    const fallback = setTimeout(() => setHasHydrated(true), 1500);
    return () => {
      unsub?.();
      clearTimeout(fallback);
    };
  }, []);

  const handleLogin = (email: string, password: string) => {
    const user = login(email, password);
    if (user && typeof window !== "undefined") {
      window.localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ id: user.id, email: user.email, name: user.name, role: user.role })
      );
    }
    return !!user;
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") window.localStorage.removeItem(SESSION_KEY);
    logout();
  };

  return (
    <GroceryAuthContext.Provider
      value={{
        user: currentUser,
        isAuthenticated: !!currentUser,
        isLoading,
        hasHydrated,
        login: handleLogin,
        logout: handleLogout
      }}>
      {children}
    </GroceryAuthContext.Provider>
  );
}

export function useGroceryAuth() {
  const ctx = useContext(GroceryAuthContext);
  if (!ctx) throw new Error("useGroceryAuth must be used within GroceryAuthProvider");
  return ctx;
}
