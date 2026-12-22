"use client";

import Link from "next/link";
import { CalendarClock, Search, Stethoscope } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/components/auth/AuthProvider";
import { buttonVariants } from "@/components/ui/button";

export default function PatientDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["patient"]}>
      <PatientDashboardContent />
    </ProtectedRoute>
  );
}

function PatientDashboardContent() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-teal-600 to-cyan-700 p-6 text-white shadow-sm sm:p-8">
          <p className="text-sm font-medium text-teal-100">Patient dashboard</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Welcome back, {user?.name?.split(" ")[0] || "there"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-teal-50/90">
            Find a specialist, book an available slot, and keep track of your appointments from one place.
          </p>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <Link href="/doctors" className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md">
            <div className="flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Search className="size-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">Find a doctor</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Browse specialists, compare fees, and view real profiles.</p>
            <span className="mt-4 inline-flex text-sm font-medium text-teal-700">Browse doctors →</span>
          </Link>

          <Link href="/patient/appointments" className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md">
            <div className="flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <CalendarClock className="size-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">My appointments</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">See booking status, appointment details, and cancel pending requests.</p>
            <span className="mt-4 inline-flex text-sm font-medium text-teal-700">View appointments →</span>
          </Link>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Stethoscope className="size-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">Your account</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Signed in as <span className="font-medium text-slate-900">{user?.email}</span>.</p>
            <Link href="/doctors" className={buttonVariants({ variant: "outline", className: "mt-4" })}>
              Book an appointment
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
