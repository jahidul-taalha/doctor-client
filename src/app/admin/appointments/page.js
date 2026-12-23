"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatusBadge from "@/components/appointments/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { AuthAlert } from "@/components/auth/AuthShell";

const navItems = [
  { href: "/admin/dashboard", label: "Overview", icon: "overview" },
  { href: "/admin/users", label: "Users", icon: "users" },
  { href: "/admin/doctors", label: "Doctors", icon: "doctors" },
  { href: "/admin/appointments", label: "Appointments", icon: "appointments" },
  { href: "/admin/payments", label: "Payments", icon: "payments" },
];

const statusOptions = ["", "pending", "paid", "approved", "completed", "cancelled"];
const adminActions = {
  pending: ["approved", "cancelled"],
  paid: ["approved", "completed", "cancelled"],
  approved: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export default function AdminAppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminAppointmentsContent />
    </ProtectedRoute>
  );
}

function AdminAppointmentsContent() {
  const [appointments, setAppointments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const qs = new URLSearchParams({ page: String(page), limit: "10" });
        if (status) qs.set("status", status);
        const res = await apiRequest(`/api/appointments?${qs.toString()}`);
        if (!active) return;
        setAppointments(res.appointments || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        if (!active) return;
        setError(err.message || "Unable to load appointments.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [page, status]);

  const updateStatus = async (id, nextStatus) => {
    setActionError("");
    setBusy(`${id}:${nextStatus}`);
    try {
      const res = await apiRequest(`/api/appointments/${id}/status`, { method: "PATCH", body: { status: nextStatus } });
      setAppointments((prev) => prev.map((a) => (a.id === id ? res.appointment : a)));
    } catch (err) {
      setActionError(err.message || "Unable to update appointment.");
    } finally {
      setBusy("");
    }
  };

  return (
    <DashboardShell title="Appointment management" description="Review all bookings and apply valid status changes." navItems={navItems}>
      {actionError ? <div className="mb-6"><AuthAlert>{actionError}</AuthAlert></div> : null}
      {error ? <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">{error}</div> : null}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">All appointments</h2>
            <p className="mt-1 text-sm text-slate-500">{pagination.total} record(s)</p>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600">Filter by status</span>
            <select
              value={status}
              onChange={(e) => { setPage(1); setStatus(e.target.value); }}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700"
            >
              {statusOptions.map((s) => <option key={s || "all"} value={s}>{s ? s[0].toUpperCase() + s.slice(1) : "All statuses"}</option>)}
            </select>
          </label>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />)}</div>
        ) : appointments.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-slate-500">No appointments found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Patient</th>
                  <th className="px-5 py-3 font-semibold">Doctor</th>
                  <th className="px-5 py-3 font-semibold">Schedule</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => {
                  const actions = adminActions[a.status] || [];
                  return (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-900">{a.patientName}</p>
                        <p className="text-xs text-slate-500">{a.patientEmail}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-900">{a.doctorName}</p>
                        <p className="text-xs text-slate-500">{a.specialization}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        <p>{formatDate(a.appointmentDate)}</p>
                        <p className="text-xs text-slate-500">{a.slot} UTC · ৳{a.consultationFee}</p>
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={a.status} /></td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          {actions.length === 0 ? <span className="text-xs text-slate-500">No actions</span> : actions.map((next) => (
                            <Button
                              key={next}
                              type="button"
                              size="sm"
                              variant={next === "cancelled" ? "outline" : "default"}
                              disabled={busy === `${a.id}:${next}`}
                              onClick={() => updateStatus(a.id, next)}
                              className={next === "cancelled" ? "border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800" : ""}
                            >
                              {busy === `${a.id}:${next}` ? "..." : next}
                            </Button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between gap-4 border-t border-slate-100 px-5 py-4">
          <p className="text-sm text-slate-500">Page {pagination.page} of {pagination.totalPages || 1}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <Button type="button" variant="outline" size="sm" disabled={page >= (pagination.totalPages || 1) || loading} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
