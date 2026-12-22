"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { AuthLoading } from "./AuthShell";
import { getAllowedRedirect } from "@/lib/auth";

export default function GuestOnly({ children }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(getAllowedRedirect(searchParams.get("next"), user.role));
    }
  }, [isLoading, user, router, searchParams]);

  if (isLoading) {
    return <AuthLoading label="Checking your session..." />;
  }

  if (user) {
    return <AuthLoading label="Redirecting to your dashboard..." />;
  }

  return children;
}
