"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { apiRequest, ApiError } from "@/lib/api";

const AuthContext = createContext(null);

const normalizeUser = (user) => {
  if (
    !user ||
    typeof user.id !== "string" ||
    !["patient", "doctor", "admin"].includes(user.role)
  ) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const initialRequestRef = useRef(null);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest("/api/auth/me");
      const currentUser = normalizeUser(data?.user);

      setUser(currentUser);
      setAuthError(null);
      setIsLoading(false);

      return currentUser;
    } catch (error) {
      setUser(null);
      setAuthError(
        error.status === 0 || error.status === 403 ? error.message : null
      );
      setIsLoading(false);

      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    // Reuse one in-flight request across React StrictMode's dev double-effect
    // while still allowing the active effect to consume its result.
    if (!initialRequestRef.current) {
      initialRequestRef.current = apiRequest("/api/auth/me");
    }

    initialRequestRef.current
      .then((data) => {
        if (!active) {
          return;
        }

        setUser(normalizeUser(data?.user));
        setAuthError(null);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        setUser(null);
        setAuthError(
          error.status === 0 || error.status === 403 ? error.message : null
        );
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Always read the authoritative role from /api/auth/me, never from the form or login payload.
  const completeLogin = useCallback(async (failureMessage) => {
    const data = await apiRequest("/api/auth/me");
    const currentUser = normalizeUser(data?.user);

    if (!currentUser) {
      throw new ApiError(failureMessage, { status: 0 });
    }

    setUser(currentUser);
    setAuthError(null);
    setIsLoading(false);

    return currentUser;
  }, []);

  const login = useCallback(async (email, password) => {
    setAuthError(null);

    await apiRequest("/api/auth/login", {
      method: "POST",
      body: { email: email.trim().toLowerCase(), password },
    });

    return completeLogin("Unable to verify your session after login.");
  }, [completeLogin]);

  const loginWithGoogle = useCallback(async (credential) => {
    setAuthError(null);

    await apiRequest("/api/auth/google", {
      method: "POST",
      body: { credential },
    });

    return completeLogin("Unable to verify your session after Google sign-in.");
  }, [completeLogin]);

  const logout = useCallback(async () => {
    await apiRequest("/api/auth/logout", { method: "POST" });

    setUser(null);
    setAuthError(null);
    setIsLoading(false);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      authError,
      login,
      loginWithGoogle,
      logout,
      refreshUser,
      clearAuthError,
    }),
    [
      user,
      isLoading,
      authError,
      login,
      loginWithGoogle,
      logout,
      refreshUser,
      clearAuthError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
