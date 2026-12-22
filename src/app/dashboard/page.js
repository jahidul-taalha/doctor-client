"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { AuthLoading } from "@/components/auth/AuthShell";
import { buildLoginRedirect, getDashboardPath } from "@/lib/auth";

export default function DashboardIndexPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!user) {
      router.replace(buildLoginRedirect("/dashboard"));
      return;
    }

    router.replace(getDashboardPath(user.role));
  }, [isLoading, user, router]);

  return <AuthLoading label="Opening your dashboard..." />;
}
