"use client";

import Link from "next/link";
import { CalendarClock, Stethoscope, UserRound } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/components/auth/AuthProvider";
import { buttonVariants } from "@/components/ui/button";

export default function DoctorDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["doctor"]}>
      <DoctorDashboardContent />
    </ProtectedRoute>
  );
}

function DoctorDashboardContent() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-teal-600 to-cyan-700 p-6 text-white shadow-sm sm:p-8">
          <p className="text-sm font-medium text-teal-100">Doctor dashboard</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Welcome, Dr. {user?.name?.split(" ")[0] || "there"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-teal-50/90">
            Review appointment requests from patients and keep your schedule moving.
          </p>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <Link href="/doctor/appointments" className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md">
            <div className="flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <CalendarClock className="size-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">Appointments</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">See patient bookings and approve, complete, or decline requests.</p>
            <span className="mt-4 inline-flex text-sm font-medium text-teal-700">Open appointments →</span>
          </Link>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <UserRound className="size-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">Doctor profile</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Profile management is handled in the existing doctor management flow.</p>
            <Link href="/doctor/appointments" className={buttonVariants({ variant: "outline", className: "mt-4" })}>
              View requests
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Stethoscope className="size-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">Account</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Signed in as <span className="font-medium text-slate-900">{user?.email}</span>.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
