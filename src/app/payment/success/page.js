"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, Clock3, LoaderCircle, XCircle } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import { apiRequest } from "@/lib/api";
import { buttonVariants } from "@/components/ui/button";
import { AuthLoading } from "@/components/auth/AuthShell";

function SuccessContent() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointment_id");
  const [state, setState] = useState({ loading: true, error: "", data: null });

  useEffect(() => {
    let active = true;
    let attempts = 0;

    const load = async () => {
      if (!appointmentId) {
        setState({ loading: false, error: "Missing appointment reference.", data: null });
        return;
      }

      try {
        const data = await apiRequest(`/api/payments/appointment/${appointmentId}`);
        if (!active) return;
        setState({ loading: false, error: "", data });

        // Webhook may arrive slightly after redirect; poll briefly for pending.
        if (data.appointment?.status === "pending" && attempts < 6) {
          attempts += 1;
          setTimeout(load, 2000);
        }
      } catch (err) {
        if (!active) return;
        setState({ loading: false, error: err.message || "Unable to verify payment status.", data: null });
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [appointmentId]);

  const status = state.data?.appointment?.status;
  const paid = status === "paid";

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className={`px-6 py-8 text-white sm:px-8 ${paid ? "bg-gradient-to-br from-emerald-600 to-teal-700" : "bg-gradient-to-br from-teal-600 to-cyan-700"}`}>
          <div className="flex size-12 items-center justify-center rounded-2xl bg-white/15">
            {state.loading ? <LoaderCircle className="size-6 animate-spin" /> : paid ? <BadgeCheck className="size-6" /> : <Clock3 className="size-6" />}
          </div>
          <p className="mt-4 text-sm font-medium text-teal-100">Stripe checkout</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {state.loading ? "Checking payment status..." : paid ? "Payment successful" : "Payment received, verification pending"}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-teal-50/90">
            {paid
              ? "Your payment was verified by the server and the appointment is now marked as paid."
              : "If you completed checkout, the appointment will update after Stripe webhook verification. This page does not mark payment as successful by itself."}
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {state.error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <div className="flex items-start gap-2">
                <XCircle className="mt-0.5 size-4 shrink-0" />
                <span>{state.error} You can still check your appointments page.</span>
              </div>
            </div>
          ) : null}

          {state.data?.appointment ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Doctor</p>
                <p className="mt-2 text-base font-semibold text-slate-900">{state.data.appointment.doctorName}</p>
                <p className="mt-1 text-sm text-slate-600">{state.data.appointment.appointmentDate} at {state.data.appointment.slot} (UTC)</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Payment</p>
                <p className="mt-2 text-base font-semibold text-slate-900">৳{state.data.appointment.consultationFee} BDT</p>
                <p className="mt-1 text-sm text-slate-600">
                  Appointment status: <span className="font-medium capitalize text-slate-900">{state.data.appointment.status}</span>
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/patient/appointments" className={buttonVariants({ className: "bg-teal-600 text-white hover:bg-teal-700" })}>
              Go to my appointments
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

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <Suspense fallback={<AuthLoading label="Loading payment status..." />}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
