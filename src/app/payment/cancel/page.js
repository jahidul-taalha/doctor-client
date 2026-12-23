"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import { buttonVariants } from "@/components/ui/button";
import { AuthLoading } from "@/components/auth/AuthShell";

function CancelContent() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointment_id");

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-slate-700 to-slate-900 px-6 py-8 text-white sm:px-8">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-white/10">
            <XCircle className="size-6" />
          </div>
          <p className="mt-4 text-sm font-medium text-slate-300">Stripe checkout</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Payment cancelled</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-200">
            No payment was completed. Your appointment is still in its previous state. You can try paying again from your appointments page.
          </p>
        </div>
        <div className="p-6 sm:p-8">
          {appointmentId ? (
            <p className="text-sm text-slate-600">Appointment reference: <span className="font-mono text-slate-800">{appointmentId}</span></p>
          ) : null}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/patient/appointments" className={buttonVariants({ className: "bg-teal-600 text-white hover:bg-teal-700" })}>
              Return to my appointments
            </Link>
            <Link href="/doctors" className={buttonVariants({ variant: "outline" })}>
              Browse doctors
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function PaymentCancelPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <Suspense fallback={<AuthLoading label="Loading..." />}>
        <CancelContent />
      </Suspense>
    </div>
  );
}
