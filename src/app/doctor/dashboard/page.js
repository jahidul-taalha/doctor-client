"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Stethoscope,
  XCircle,
} from "lucide-react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/appointments/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatDate, formatBdtFromPaisa } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { AuthAlert } from "@/components/auth/AuthShell";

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

export default function DoctorDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["doctor"]}>
      <DoctorDashboardContent />
    </ProtectedRoute>
  );
}

function DoctorDashboardContent() {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyKey, setBusyKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [statsRes, apptRes] = await Promise.all([
          apiRequest("/api/stats/dashboard"),
          apiRequest("/api/appointments/my?page=1&limit=8"),
        ]);
        if (!active) return;
        setStats(statsRes.stats || null);
        setAppointments(apptRes.appointments || []);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Unable to load dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const refresh = () => setRefreshKey((v) => v + 1);

  const updateStatus = async (id, status) => {
    setActionError("");
    setBusyKey(`${id}:${status}`);
    try {
      const data = await apiRequest(`/api/appointments/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      setAppointments((prev) => prev.map((item) => (item.id === id ? data.appointment : item)));
      // refresh stats after action
      const statsRes = await apiRequest("/api/stats/dashboard");
      setStats(statsRes.stats || null);
    } catch (err) {
      setActionError(err.message || "Unable to update appointment.");
    } finally {
      setBusyKey("");
    }
  };

  return (
    <DashboardShell
      title="Doctor overview"
      description="Manage appointment requests, today's schedule, and completed consultations."
      navItems={navItems}
    >
      {error ? (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          <p className="font-medium">Could not load dashboard</p>
          <p className="mt-1">{error}</p>
          <Button type="button" variant="outline" className="mt-3" onClick={refresh}>Try again</Button>
        </div>
      ) : null}
      {actionError ? <div className="mb-6"><AuthAlert>{actionError}</AuthAlert></div> : null}

      {!loading && stats && stats.hasProfile === false ? (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <p className="font-medium">Doctor profile not found</p>
          <p className="mt-1">Your account is a doctor role, but no doctor profile record was found. Ask an admin to set up your doctor profile.</p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />)
        ) : (
          <>
            <StatCard label="Total appointments" value={stats?.totalAppointments ?? 0} icon={CalendarClock} tone="teal" hint="All assigned to you" />
            <StatCard label="Pending requests" value={stats?.pendingRequests ?? 0} icon={Clock3} tone="amber" hint="Pending or paid, needs action" />
            <StatCard label="Today's appointments" value={stats?.todayAppointments ?? 0} icon={CalendarCheck2} tone="blue" hint="Scheduled for today (UTC)" />
            <StatCard label="Completed" value={stats?.completedAppointments ?? 0} icon={CheckCircle2} tone="emerald" hint="Consultations finished" />
          </>
        )}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent appointment requests</h2>
              <p className="mt-1 text-sm text-slate-500">Review and update appointment status.</p>
            </div>
            <Link href="/doctor/appointments" className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800">
              View all <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="p-5 space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />)}</div>
          ) : appointments.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                <CalendarClock className="size-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">No appointments yet</h3>
              <p className="mt-2 text-sm text-slate-600">When patients book your slots, they will appear here.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {appointments.map((appointment) => {
                const actions = nextActions[appointment.status] || [];
                return (
                  <div key={appointment.id} className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-slate-900">{appointment.patientName}</p>
                        <StatusBadge status={appointment.status} />
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {formatDate(appointment.appointmentDate)} · {appointment.slot} UTC
                        <span className="text-slate-300"> · </span>
                        ৳{appointment.consultationFee}
                      </p>
                      {appointment.reason ? <p className="mt-1 text-xs text-slate-500 line-clamp-1">Reason: {appointment.reason}</p> : null}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {actions.length === 0 ? (
                        <span className="text-xs text-slate-500">No actions</span>
                      ) : actions.map((action) => {
                        const Icon = action.icon;
                        const key = `${appointment.id}:${action.status}`;
                        return (
                          <Button
                            key={action.status}
                            type="button"
                            variant={action.variant}
                            size="sm"
                            disabled={busyKey === key}
                            onClick={() => updateStatus(appointment.id, action.status)}
                            className={action.status === "cancelled" ? "border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800" : ""}
                          >
                            <Icon className="size-4" aria-hidden="true" />
                            {busyKey === key ? "Updating..." : action.label}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">Practice summary</h2>
            <p className="mt-1 text-sm text-slate-500">A quick snapshot of your workspace.</p>
          </div>
          <div className="p-5 space-y-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Verified earnings</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{formatBdtFromPaisa(stats?.verifiedRevenue || 0)}</p>
              <p className="mt-1 text-xs text-slate-500">From {stats?.verifiedPaymentsCount ?? 0} verified payment(s)</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Stethoscope className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">Appointment workflow</p>
                  <p className="text-xs text-slate-500">Pending/paid → approved → completed</p>
                </div>
              </div>
            </div>
            <p className="text-xs leading-5 text-slate-500">
              You can only view and manage your own appointments. Status changes are validated by the server.
            </p>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
