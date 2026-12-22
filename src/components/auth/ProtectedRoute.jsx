"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { AuthLoading } from "./AuthShell";
import { buildLoginRedirect, getDashboardPath } from "@/lib/auth";

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const isAllowed = !allowedRoles || allowedRoles.includes(user?.role);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!user) {
      const destination = buildLoginRedirect(
        window.location.pathname,
        window.location.search
      );
      router.replace(destination);
      return;
    }

    if (!isAllowed) {
      router.replace(getDashboardPath(user.role));
    }
  }, [isLoading, user, isAllowed, router]);

  if (isLoading) {
    return <AuthLoading label="Verifying your session..." />;
  }

  if (!user) {
    return <AuthLoading label="Redirecting to login..." />;
  }

  if (!isAllowed) {
    return <AuthLoading label="Redirecting to your dashboard..." />;
  }

  return children;
}
