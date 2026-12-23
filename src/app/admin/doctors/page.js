"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { apiRequest } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { AuthAlert } from "@/components/auth/AuthShell";

const navItems = [
  { href: "/admin/dashboard", label: "Overview", icon: "overview" },
  { href: "/admin/users", label: "Users", icon: "users" },
  { href: "/admin/doctors", label: "Doctors", icon: "doctors" },
  { href: "/admin/appointments", label: "Appointments", icon: "appointments" },
  { href: "/admin/payments", label: "Payments", icon: "payments" },
];

export default function AdminDoctorsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDoctorsContent />
    </ProtectedRoute>
  );
}

function AdminDoctorsContent() {
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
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
        const res = await apiRequest(`/api/doctors?page=${page}&limit=10&sortBy=createdAt&order=desc`);
        if (!active) return;
        setDoctors(res.doctors || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        if (!active) return;
        setError(err.message || "Unable to load doctors.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [page]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this doctor profile? This cannot be undone.")) return;
    setActionError("");
    setBusy(id);
    try {
      await apiRequest(`/api/doctors/${id}`, { method: "DELETE" });
      setDoctors((prev) => prev.filter((d) => d.id !== id));
      setPagination((p) => ({ ...p, total: Math.max(0, (p.total || 1) - 1) }));
    } catch (err) {
      setActionError(err.message || "Unable to delete doctor.");
    } finally {
      setBusy("");
    }
  };

  return (
    <DashboardShell title="Doctor management" description="Review doctor profiles and remove invalid records when needed." navItems={navItems}>
      {actionError ? <div className="mb-6"><AuthAlert>{actionError}</AuthAlert></div> : null}
      {error ? <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">{error}</div> : null}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">Doctor profiles</h2>
          <p className="mt-1 text-sm text-slate-500">{pagination.total} profile(s)</p>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />)}</div>
        ) : doctors.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-slate-500">No doctor profiles found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Doctor</th>
                  <th className="px-5 py-3 font-semibold">Specialization</th>
                  <th className="px-5 py-3 font-semibold">Fee</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900">{d.name}</p>
                      <p className="text-xs text-slate-500">{d.experience || 0} yrs experience</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">{d.specialization}</td>
                    <td className="px-5 py-4 text-slate-700">৳{d.consultationFee}</td>
                    <td className="px-5 py-4 text-slate-600">{formatDateTime(d.createdAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Link href={`/doctors/${d.id}`} className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">View</Link>
                        <Button type="button" variant="outline" size="sm" disabled={busy === d.id} onClick={() => handleDelete(d.id)} className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800">
                          {busy === d.id ? "Deleting..." : "Delete"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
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
