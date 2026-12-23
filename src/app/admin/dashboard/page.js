"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CreditCard,
  ShieldCheck,
  Stethoscope,
  Users,
  Wallet,
} from "lucide-react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/appointments/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatDate, formatBdtFromPaisa, formatDateTime } from "@/lib/format";

const navItems = [
  { href: "/admin/dashboard", label: "Overview", icon: "overview" },
  { href: "/admin/users", label: "Users", icon: "users" },
  { href: "/admin/doctors", label: "Doctors", icon: "doctors" },
  { href: "/admin/appointments", label: "Appointments", icon: "appointments" },
  { href: "/admin/payments", label: "Payments", icon: "payments" },
];

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}

function AdminDashboardContent() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest("/api/stats/dashboard");
        if (!active) return;
        setStats(res.stats || null);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Unable to load admin dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return (
    <DashboardShell
      title="Admin overview"
      description="Monitor platform activity, manage users, and review verified payments."
      navItems={navItems}
    >
      {error ? (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          <p className="font-medium">Could not load dashboard</p>
          <p className="mt-1">{error}</p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />)
        ) : (
          <>
            <StatCard label="Total users" value={stats?.totalUsers ?? 0} icon={Users} tone="teal" hint={`${stats?.totalPatients ?? 0} patients · ${stats?.totalDoctorUsers ?? 0} doctor users`} />
            <StatCard label="Total doctors" value={stats?.totalDoctors ?? 0} icon={Stethoscope} tone="blue" hint="Doctor profiles" />
            <StatCard label="Total appointments" value={stats?.totalAppointments ?? 0} icon={CalendarClock} tone="slate" hint="All booking records" />
            <StatCard label="Verified payments" value={stats?.verifiedPaymentsCount ?? 0} icon={CreditCard} tone="emerald" hint="Webhook-verified only" />
            <StatCard label="Verified revenue" value={formatBdtFromPaisa(stats?.verifiedRevenue || 0)} icon={Wallet} tone="amber" hint="Paid payments total" />
            <StatCard label="Platform status" value="Live" icon={ShieldCheck} tone="teal" hint="Auth, booking & payments active" />
          </>
        )}
      </div>

      {!loading && stats?.appointmentStatusCounts ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Appointment status breakdown</h2>
          <p className="mt-1 text-sm text-slate-500">Real counts from the appointments collection.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-5">
            {[
              ["Pending", stats.appointmentStatusCounts.pending, "bg-amber-500"],
              ["Paid", stats.appointmentStatusCounts.paid, "bg-sky-500"],
              ["Approved", stats.appointmentStatusCounts.approved, "bg-teal-500"],
              ["Completed", stats.appointmentStatusCounts.completed, "bg-emerald-500"],
              ["Cancelled", stats.appointmentStatusCounts.cancelled, "bg-slate-400"],
            ].map(([label, count, color]) => {
              const total = stats.totalAppointments || 1;
              const pct = Math.round(((count || 0) / total) * 100);
              return (
                <div key={label} className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-700">{label}</p>
                    <p className="text-sm font-semibold text-slate-900">{count || 0}</p>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-slate-200">
                    <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500">{pct}% of total</p>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent appointments</h2>
              <p className="mt-1 text-sm text-slate-500">Latest bookings across the platform.</p>
            </div>
            <Link href="/admin/appointments" className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800">
              Manage <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {loading ? <div className="p-5 space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />)}</div> :
          (stats?.recentAppointments?.length ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Patient</th>
                    <th className="px-5 py-3 font-semibold">Doctor</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentAppointments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900">{a.patientName}</p>
                        <p className="text-xs text-slate-500">{formatDate(a.appointmentDate)}</p>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{a.doctorName}</td>
                      <td className="px-5 py-3"><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="px-5 py-10 text-center text-sm text-slate-500">No appointments yet.</p>)}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent payments</h2>
              <p className="mt-1 text-sm text-slate-500">Latest Stripe payment records.</p>
            </div>
            <Link href="/admin/payments" className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800">
              Manage <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {loading ? <div className="p-5 space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />)}</div> :
          (stats?.recentPayments?.length ? (
            <ul className="divide-y divide-slate-100">
              {stats.recentPayments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">{formatBdtFromPaisa(p.amount)} <span className="font-normal text-slate-400">{p.currency?.toUpperCase()}</span></p>
                    <p className="mt-1 text-xs text-slate-500">{formatDateTime(p.createdAt)} · {p.id.slice(-8)}</p>
                  </div>
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${p.status === "paid" ? "bg-emerald-50 text-emerald-700" : p.status === "pending" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                    {p.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : <p className="px-5 py-10 text-center text-sm text-slate-500">No payments yet.</p>)}
        </section>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { href: "/admin/users", title: "User management", desc: "Roles and block status", icon: Users },
          { href: "/admin/doctors", title: "Doctor management", desc: "Profiles and listings", icon: Stethoscope },
          { href: "/admin/appointments", title: "Appointments", desc: "All booking records", icon: CalendarClock },
          { href: "/admin/payments", title: "Payments", desc: "Verified revenue records", icon: CreditCard },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="group rounded-2xl border border-teal-100 bg-gradient-to-br from-white to-teal-50/40 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md">
              <div className="flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-teal-700">Open <ArrowRight className="size-4" aria-hidden="true" /></span>
            </Link>
          );
        })}
      </div>
    </DashboardShell>
  );
}
