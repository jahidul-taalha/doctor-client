"use client";

import Link from "next/link";
import { HeartPulse, ShieldCheck, Stethoscope } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/components/auth/AuthProvider";
import { ROLE_LABELS, getDashboardPath } from "@/lib/auth";

export default function Home() {
  const { user, isLoading } = useAuth();

  return (
    <main className="flex flex-1 flex-col bg-gradient-to-br from-teal-50 via-white to-sky-50">
      <header className="border-b border-slate-200/80 bg-white/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-teal-800 transition-opacity hover:opacity-80"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Stethoscope className="size-4.5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight">MediBridge</span>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-3">
            <Link href="/doctors" className="hidden text-sm font-medium text-slate-600 hover:text-teal-700 sm:inline-flex">
              Find Doctors
            </Link>
            {isLoading ? (
              <span className="text-sm text-slate-500">Checking session...</span>
            ) : user ? (
              <>
                <span className="hidden text-sm font-medium text-slate-600 lg:inline">
                  {user.name} ({ROLE_LABELS[user.role]})
                </span>
                <Link
                  href={getDashboardPath(user.role)}
                  className={buttonVariants({ size: "sm" })}
                >
                  Go to dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Sign in
                </Link>
                <Link href="/register" className={buttonVariants({ size: "sm" })}>
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-24">
        <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-teal-800">
          <HeartPulse className="size-3.5" aria-hidden="true" />
          Connected healthcare
        </span>

        <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Care that connects patients and doctors
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
          MediBridge gives patients, doctors, and administrators a secure place to
          manage their healthcare workflow. Sign in to continue to your role-based
          workspace.
        </p>

        <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/doctors"
            className={buttonVariants({ size: "lg", className: "h-11 px-7" })}
          >
            Find a doctor
          </Link>
          {isLoading ? (
            <Button disabled variant="outline" size="lg" className="h-11">
              Loading...
            </Button>
          ) : user ? (
            <Link
              href={getDashboardPath(user.role)}
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "h-11 px-7",
              })}
            >
              Open {ROLE_LABELS[user.role]} dashboard
            </Link>
          ) : (
            <Link
              href="/register"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "h-11 px-7",
              })}
            >
              Create patient account
            </Link>
          )}
        </div>

        <div className="mt-12 flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="size-4 text-teal-700" aria-hidden="true" />
          Secure sessions powered by HTTP-only cookies and backend verification.
        </div>
      </div>
    </main>
  );
}
