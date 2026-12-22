"use client";

import { useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, XCircle } from "lucide-react";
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

const nextActions = {
  pending: [
    { status: "approved", label: "Approve", icon: CheckCircle2, variant: "default" },
    { status: "cancelled", label: "Decline", icon: XCircle, variant: "outline" },
  ],
  paid: [
    { status: "approved", label: "Approve", icon: CheckCircle2, variant: "default" },
    { status: "completed", label: "Mark completed", icon: CheckCircle2, variant: "outline" },
  ],
  approved: [
    { status: "completed", label: "Mark completed", icon: CheckCircle2, variant: "default" },
    { status: "cancelled", label: "Cancel", icon: XCircle, variant: "outline" },
  ],
};

export default function DoctorAppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={["doctor"]}>
      <DoctorAppointmentsContent />
    </ProtectedRoute>
  );
}

function DoctorAppointmentsContent() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyKey, setBusyKey] = useState("");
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

  const updateStatus = async (id, status) => {
    setActionError("");
    setBusyKey(`${id}:${status}`);
    try {
      const data = await apiRequest(`/api/appointments/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      setAppointments((prev) => prev.map((item) => (item.id === id ? data.appointment : item)));
    } catch (err) {
      setActionError(err.message || "Unable to update appointment.");
    } finally {
      setBusyKey("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Doctor workspace</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Appointment requests
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Review patient bookings and update their status.
          </p>
        </div>

        {actionError ? <div className="mt-6"><AuthAlert>{actionError}</AuthAlert></div> : null}
        {error ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
            <p className="font-medium">Could not load appointments</p>
            <p className="mt-1">{error}</p>
            <Button type="button" variant="outline" className="mt-3" onClick={load}>Try again</Button>
          </div>
        ) : null}

        {isLoading ? (
          <div className="mt-8 grid gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white" />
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
              When patients book your available slots, requests will appear here.
            </p>
          </div>
        ) : null}

        {!isLoading && !error && appointments.length > 0 ? (
          <div className="mt-8 grid gap-4">
            {appointments.map((appointment) => {
              const actions = nextActions[appointment.status] || [];
              return (
                <article key={appointment.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-semibold text-slate-900">{appointment.patientName}</h2>
                        <StatusBadge status={appointment.status} />
                      </div>
                      <p className="mt-1 text-sm text-slate-600">{appointment.patientEmail}</p>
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
                      {actions.length === 0 ? (
                        <span className="text-xs text-slate-500">No actions available</span>
                      ) : (
                        actions.map((action) => {
                          const Icon = action.icon;
                          const key = `${appointment.id}:${action.status}`;
                          return (
                            <Button
                              key={action.status}
                              type="button"
                              variant={action.variant}
                              disabled={busyKey === key}
                              onClick={() => updateStatus(appointment.id, action.status)}
                              className={action.status === "cancelled" ? "border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800" : ""}
                            >
                              <Icon className="size-4" aria-hidden="true" />
                              {busyKey === key ? "Updating..." : action.label}
                            </Button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </main>
    </div>
  );
}
