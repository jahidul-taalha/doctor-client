"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { apiRequest } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { AuthAlert } from "@/components/auth/AuthShell";
import { useAuth } from "@/components/auth/AuthProvider";

const navItems = [
  { href: "/admin/dashboard", label: "Overview", icon: "overview" },
  { href: "/admin/users", label: "Users", icon: "users" },
  { href: "/admin/doctors", label: "Doctors", icon: "doctors" },
  { href: "/admin/appointments", label: "Appointments", icon: "appointments" },
  { href: "/admin/payments", label: "Payments", icon: "payments" },
];

const roles = ["patient", "doctor", "admin"];

export default function AdminUsersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminUsersContent />
    </ProtectedRoute>
  );
}

function AdminUsersContent() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 10 });
  const [page, setPage] = useState(1);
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
        const res = await apiRequest(`/api/users?page=${page}&limit=10`);
        if (!active) return;
        setUsers(res.users || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0, limit: 10 });
      } catch (err) {
        if (!active) return;
        setError(err.message || "Unable to load users.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [page]);

  const updateRole = async (id, role) => {
    setActionError("");
    setBusy(`role:${id}`);
    try {
      const res = await apiRequest(`/api/users/${id}/role`, { method: "PATCH", body: { role } });
      setUsers((prev) => prev.map((u) => (u.id === id ? res.user : u)));
    } catch (err) {
      setActionError(err.message || "Unable to update role.");
    } finally {
      setBusy("");
    }
  };

  const toggleBlock = async (u) => {
    setActionError("");
    setBusy(`block:${u.id}`);
    try {
      const path = u.isBlocked ? `/api/users/${u.id}/unblock` : `/api/users/${u.id}/block`;
      const res = await apiRequest(path, { method: "PATCH" });
      setUsers((prev) => prev.map((x) => (x.id === u.id ? res.user : x)));
    } catch (err) {
      setActionError(err.message || "Unable to update block status.");
    } finally {
      setBusy("");
    }
  };

  const pendingDoctorRequests = users.filter((u) => u.doctorRequest === "pending" && u.role !== "doctor");

  return (
    <DashboardShell title="User management" description="View users, change roles, approve doctor requests, and block or unblock accounts." navItems={navItems}>
      {actionError ? <div className="mb-6"><AuthAlert>{actionError}</AuthAlert></div> : null}
      {error ? <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">{error}</div> : null}

      {pendingDoctorRequests.length > 0 ? (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-base font-semibold text-amber-950">Pending doctor requests</h2>
          <p className="mt-1 text-sm text-amber-800">These users registered as doctor applicants. Approve to grant the Doctor role.</p>
          <div className="mt-4 space-y-3">
            {pendingDoctorRequests.map((u) => (
              <div key={u.id} className="flex flex-col gap-3 rounded-xl bg-white/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
                <Button type="button" size="sm" disabled={busy === `role:${u.id}`} onClick={() => updateRole(u.id, "doctor")} className="bg-teal-600 text-white hover:bg-teal-700">
                  {busy === `role:${u.id}` ? "Approving..." : "Approve doctor"}
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">All users</h2>
            <p className="mt-1 text-sm text-slate-500">{pagination.total} total user(s)</p>
          </div>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />)}</div>
        ) : users.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-slate-500">No users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isSelf = me?.id === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-900">{u.name} {isSelf ? <span className="ml-1 text-xs text-teal-700">(You)</span> : null}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                        {u.doctorRequest === "pending" && u.role !== "doctor" ? <p className="mt-1 text-xs font-medium text-amber-700">Doctor request pending</p> : null}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={u.role}
                          disabled={isSelf || busy === `role:${u.id}`}
                          onChange={(e) => updateRole(u.id, e.target.value)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                          aria-label={`Change role for ${u.name}`}
                        >
                          {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${u.isBlocked ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
                          {u.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{formatDateTime(u.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          {u.doctorRequest === "pending" && u.role !== "doctor" ? (
                            <Button type="button" size="sm" disabled={isSelf || busy === `role:${u.id}`} onClick={() => updateRole(u.id, "doctor")} className="bg-teal-600 text-white hover:bg-teal-700">
                              {busy === `role:${u.id}` ? "Saving..." : "Approve"}
                            </Button>
                          ) : null}
                          <Button type="button" variant="outline" size="sm" disabled={isSelf || busy === `block:${u.id}`} onClick={() => toggleBlock(u)} className={u.isBlocked ? "" : "border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"}>
                            {busy === `block:${u.id}` ? "Saving..." : u.isBlocked ? "Unblock" : "Block"}
                          </Button>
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
