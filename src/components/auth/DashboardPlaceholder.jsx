"use client";

import { useState } from "react";
import { LogOut, RefreshCw, ShieldCheck, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "./AuthProvider";
import ProtectedRoute from "./ProtectedRoute";
import { AuthAlert, AuthLoading } from "./AuthShell";
import { ROLE_LABELS } from "@/lib/auth";

function DashboardContent({ role, title, description }) {
  const { user, logout, refreshUser } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    setLogoutError("");
    setIsLoggingOut(true);

    try {
      await logout();
      // Full navigation avoids a race with ProtectedRoute's redirect effect
      // and clears all in-memory client state after the backend clears the cookie.
      window.location.replace("/login");
    } catch (error) {
      setLogoutError(
        error.message || "Logout failed. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshUser();
    setIsRefreshing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-sky-50">
      <header className="border-b border-slate-200 bg-white/90">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5 text-teal-800">
            <span className="flex size-9 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Stethoscope className="size-4.5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight">MediBridge</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {ROLE_LABELS[user.role] || user.role}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label="Refresh session"
            >
              <RefreshCw
                className={isRefreshing ? "size-4 animate-spin" : "size-4"}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <LogOut className="size-4" aria-hidden="true" />
              {isLoggingOut ? "Signing out..." : "Sign out"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {logoutError ? (
          <div className="mb-6 max-w-xl">
            <AuthAlert>{logoutError}</AuthAlert>
          </div>
        ) : null}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            {ROLE_LABELS[role]} area
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {description}
          </p>

          <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-slate-500">Signed in as</dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Email</dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">{user.email}</dd>
            </div>
          </dl>

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Your session is verified by the backend through the HTTP-only cookie.
            Role-specific dashboard features are not implemented yet.
          </div>
        </div>
      </main>
    </div>
  );
}

export default function DashboardPlaceholder({ role, title, description }) {
  return (
    <ProtectedRoute allowedRoles={[role]}>
      <DashboardContent role={role} title={title} description={description} />
    </ProtectedRoute>
  );
}
