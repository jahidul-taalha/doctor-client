"use client";

import Link from "next/link";
import { CalendarDays, Stethoscope, UserRound } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { ROLE_LABELS, getDashboardPath } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinkClass =
  "text-sm font-medium text-slate-600 transition-colors hover:text-teal-700";

export default function SiteHeader({ className }) {
  const { user, isLoading } = useAuth();

  return (
    <header className={cn("border-b border-slate-200/80 bg-white/90 backdrop-blur", className)}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-teal-800 transition-opacity hover:opacity-80"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
              <Stethoscope className="size-4.5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight">MediBridge</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-5 md:flex">
            <Link href="/doctors" className={navLinkClass}>
              Find Doctors
            </Link>
            {user?.role === "patient" ? (
              <Link href="/patient/appointments" className={navLinkClass}>
                My Appointments
              </Link>
            ) : null}
            {user?.role === "doctor" ? (
              <Link href="/doctor/appointments" className={navLinkClass}>
                Appointments
              </Link>
            ) : null}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {isLoading ? (
            <span className="text-sm text-slate-500">Checking session...</span>
          ) : user ? (
            <>
              <Link
                href={user.role === "patient" ? "/patient/appointments" : getDashboardPath(user.role)}
                className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 sm:inline-flex"
              >
                <UserRound className="size-3.5 text-teal-700" aria-hidden="true" />
                {user.name}
                <span className="text-slate-400">·</span>
                <span className="text-teal-700">{ROLE_LABELS[user.role]}</span>
              </Link>
              <Link
                href={getDashboardPath(user.role)}
                className={buttonVariants({ size: "sm" })}
              >
                <CalendarDays className="size-4" aria-hidden="true" />
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonVariants({ variant: "outline", size: "sm" })}>
                Sign in
              </Link>
              <Link href="/register" className={buttonVariants({ size: "sm" })}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="border-t border-slate-100 px-4 py-2 md:hidden">
        <nav aria-label="Primary mobile" className="mx-auto flex max-w-6xl items-center gap-4">
          <Link href="/doctors" className={navLinkClass}>
            Find Doctors
          </Link>
          {user?.role === "patient" ? (
            <Link href="/patient/appointments" className={navLinkClass}>
              My Appointments
            </Link>
          ) : null}
          {user?.role === "doctor" ? (
            <Link href="/doctor/appointments" className={navLinkClass}>
              Appointments
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
