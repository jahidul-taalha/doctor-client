"use client";

import { useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, XCircle } from "lucide-react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatusBadge from "@/components/appointments/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { AuthAlert } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/doctor/dashboard", label: "Overview", icon: "overview" },
  { href: "/doctor/appointments", label: "Appointments", icon: "appointments" },
];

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
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      setIsLoading(true);
      setError("");
      try {
        const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
        const data = await apiRequest(`/api/appointments/my${qs}`);
        if (!active) return;
        setAppointments(data.appointments || []);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Unable to load appointments.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [refreshKey, statusFilter]);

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
    <DashboardShell title="Appointments" description="Review patient bookings and update their status." navItems={navItems}>
      {actionError ? <div className="mb-6"><AuthAlert>{actionError}</AuthAlert></div> : null}
      {error ? (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          <p className="font-medium">Could not load appointments</p>
          <p className="mt-1">{error}</p>
          <Button type="button" variant="outline" className="mt-3" onClick={load}>Try again</Button>
        </div>
      ) : null}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Appointment requests</h2>
            <p className="mt-1 text-sm text-slate-500">Only your own appointments are shown.</p>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Filter</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700">
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="approved">Approved</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
        </div>

        {isLoading ? (
          <div className="p-5 space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />)}</div>
        ) : !error && appointments.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <CalendarClock className="size-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">No appointments found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">When patients book your available slots, requests will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {appointments.map((appointment) => {
              const actions = nextActions[appointment.status] || [];
              return (
                <article key={appointment.id} className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-semibold text-slate-900">{appointment.patientName}</h2>
                      <StatusBadge status={appointment.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{appointment.patientEmail}</p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                      <span><span className="text-slate-400">Date:</span> {formatDate(appointment.appointmentDate)}</span>
                      <span><span className="text-slate-400">Time:</span> {appointment.slot} (UTC)</span>
                      <span><span className="text-slate-400">Fee:</span> ৳{appointment.consultationFee}</span>
                    </div>
                    {appointment.reason ? <p className="mt-2 text-sm text-slate-600"><span className="text-slate-400">Reason:</span> {appointment.reason}</p> : null}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {actions.length === 0 ? (
                      <span className="text-xs text-slate-500">No actions available</span>
                    ) : actions.map((action) => {
                      const Icon = action.icon;
                      const key = `${appointment.id}:${action.status}`;
                      return (
                        <Button key={action.status} type="button" variant={action.variant} size="sm" disabled={busyKey === key} onClick={() => updateStatus(appointment.id, action.status)} className={action.status === "cancelled" ? "border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800" : ""}>
                          <Icon className="size-4" aria-hidden="true" />
                          {busyKey === key ? "Updating..." : action.label}
                        </Button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
