"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarClock, CreditCard, Search, ShieldCheck, XCircle } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import StatusBadge from "@/components/appointments/StatusBadge";
import { apiRequest } from "@/lib/api";
import { AuthAlert } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";

const formatDate = (value) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

function AppointmentSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="h-5 w-40 rounded bg-slate-200" />
          <div className="h-4 w-28 rounded bg-slate-100" />
        </div>
        <div className="h-6 w-20 rounded-full bg-slate-100" />
      </div>
      <div className="mt-4 h-4 w-56 rounded bg-slate-100" />
      <div className="mt-5 h-9 w-28 rounded-lg bg-slate-100" />
    </div>
  );
}

export default function PatientAppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={["patient"]}>
      <PatientAppointmentsContent />
    </ProtectedRoute>
  );
}

function PatientAppointmentsContent() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [cancellingId, setCancellingId] = useState("");
  const [payingId, setPayingId] = useState("");
  const [paymentTarget, setPaymentTarget] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    (async () => {
      setIsLoading(true);
      setError("");
      try {
        const data = await apiRequest("/api/appointments/my");
        if (!active) return;
        setAppointments(data.appointments || []);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Unable to load appointments.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const load = () => setRefreshKey((value) => value + 1);

  const cancelAppointment = async (id) => {
    setActionError("");
    setCancellingId(id);
    try {
      const data = await apiRequest(`/api/appointments/${id}/status`, {
        method: "PATCH",
        body: { status: "cancelled" },
      });
      setAppointments((prev) => prev.map((item) => (item.id === id ? data.appointment : item)));
      setPaymentTarget((current) => (current?.id === id ? null : current));
    } catch (err) {
      setActionError(err.message || "Unable to cancel appointment.");
    } finally {
      setCancellingId("");
    }
  };

  const startPayment = async (appointment) => {
    setActionError("");
    setPayingId(appointment.id);
    try {
      const data = await apiRequest("/api/payments/create-checkout-session", {
        method: "POST",
        body: { appointmentId: appointment.id },
      });
      window.location.assign(data.url);
    } catch (err) {
      setActionError(err.message || "Unable to start payment.");
      setPayingId("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Patient workspace</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              My appointments
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Track your booking requests, upcoming visits, and past appointments.
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 text-sm font-medium text-white transition-colors hover:bg-teal-700"
          >
            <Search className="size-4" aria-hidden="true" />
            Find a doctor
          </Link>
        </div>

        {actionError ? <div className="mt-6"><AuthAlert>{actionError}</AuthAlert></div> : null}
        {error ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
            <p className="font-medium">Could not load appointments</p>
            <p className="mt-1">{error}</p>
            <Button type="button" variant="outline" className="mt-3" onClick={load}>
              Try again
            </Button>
          </div>
        ) : null}

        {isLoading ? (
          <div className="mt-8 grid gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <AppointmentSkeleton key={i} />
            ))}
          </div>
        ) : null}

        {!isLoading && !error && appointments.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <CalendarClock className="size-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">No appointments yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              When you book a doctor, your appointment details and status will appear here.
            </p>
            <Link
              href="/doctors"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-teal-600 px-4 text-sm font-medium text-white hover:bg-teal-700"
            >
              Browse doctors
            </Link>
          </div>
        ) : null}

        {!isLoading && !error && appointments.length > 0 ? (
          <div className="mt-8 grid gap-4">
            {appointments.map((appointment) => (
              <article
                key={appointment.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-lg font-semibold text-slate-900">{appointment.doctorName}</h2>
                      <StatusBadge status={appointment.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{appointment.specialization}</p>
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                      <span><span className="text-slate-400">Date:</span> {formatDate(appointment.appointmentDate)}</span>
                      <span><span className="text-slate-400">Time:</span> {appointment.slot} (UTC)</span>
                      <span><span className="text-slate-400">Fee:</span> ৳{appointment.consultationFee}</span>
                    </div>
                    {appointment.reason ? (
                      <p className="mt-3 text-sm text-slate-600">
                        <span className="text-slate-400">Reason:</span> {appointment.reason}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {appointment.status === "pending" ? (
                      <>
                        <Button
                          type="button"
                          onClick={() => setPaymentTarget((current) => (current?.id === appointment.id ? null : appointment))}
                          disabled={payingId === appointment.id}
                          className="bg-teal-600 text-white hover:bg-teal-700"
                        >
                          <CreditCard className="size-4" aria-hidden="true" />
                          {payingId === appointment.id ? "Redirecting..." : "Pay now"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => cancelAppointment(appointment.id)}
                          disabled={cancellingId === appointment.id}
                          className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                        >
                          <XCircle className="size-4" aria-hidden="true" />
                          {cancellingId === appointment.id ? "Cancelling..." : "Cancel"}
                        </Button>
                      </>
                    ) : appointment.status === "paid" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                        <ShieldCheck className="size-3.5" aria-hidden="true" />
                        Payment verified
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500">No actions available</span>
                    )}
                  </div>
                </div>

                {paymentTarget?.id === appointment.id && appointment.status === "pending" ? (
                  <div className="mt-5 rounded-2xl border border-teal-100 bg-teal-50/60 p-4 sm:p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">Payment summary</p>
                        <h3 className="mt-1 text-base font-semibold text-slate-900">Pay consultation fee securely</h3>
                        <p className="mt-1 text-sm text-slate-600">
                          You will be redirected to Stripe-hosted Checkout. Card details are handled by Stripe, not MediBridge.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
                          <span><span className="text-slate-500">Doctor:</span> {appointment.doctorName}</span>
                          <span><span className="text-slate-500">Date:</span> {formatDate(appointment.appointmentDate)}</span>
                          <span><span className="text-slate-500">Time:</span> {appointment.slot} (UTC)</span>
                          <span className="font-semibold text-slate-900">Amount: ৳{appointment.consultationFee} BDT</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" onClick={() => setPaymentTarget(null)} disabled={payingId === appointment.id}>
                          Close
                        </Button>
                        <Button
                          type="button"
                          onClick={() => startPayment(appointment)}
                          disabled={payingId === appointment.id}
                          className="bg-teal-600 text-white hover:bg-teal-700"
                        >
                          <CreditCard className="size-4" aria-hidden="true" />
                          {payingId === appointment.id ? "Redirecting to Stripe..." : "Continue to Stripe"}
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        ) : null}
      </main>
    </div>
  );
}
