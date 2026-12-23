"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  CreditCard,
  Search,
  Wallet,
} from "lucide-react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/appointments/StatusBadge";
import { apiRequest } from "@/lib/api";
import { formatDate, formatBdtFromPaisa } from "@/lib/format";

const navItems = [
  { href: "/patient/dashboard", label: "Overview", icon: "overview" },
  { href: "/patient/appointments", label: "My appointments", icon: "appointments" },
  { href: "/doctors", label: "Find doctors", icon: "doctors" },
];

export default function PatientDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["patient"]}>
      <PatientDashboardContent />
    </ProtectedRoute>
  );
}

function PatientDashboardContent() {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [statsRes, apptRes, payRes] = await Promise.all([
          apiRequest("/api/stats/dashboard"),
          apiRequest("/api/appointments/my?page=1&limit=6"),
          apiRequest("/api/payments/my?page=1&limit=5"),
        ]);
        if (!active) return;
        setStats(statsRes.stats || null);
        setAppointments(apptRes.appointments || []);
        setPayments(payRes.payments || []);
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
  }, []);

  return (
    <DashboardShell
      title="Patient overview"
      description="Track your appointments, payments, and next steps in one place."
      navItems={navItems}
    >
      {error ? (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          <p className="font-medium">Could not load dashboard</p>
          <p className="mt-1">{error}</p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />)
        ) : (
          <>
            <StatCard label="Total appointments" value={stats?.totalAppointments ?? 0} icon={CalendarClock} tone="teal" hint="All your bookings" />
            <StatCard label="Upcoming" value={stats?.upcomingAppointments ?? 0} icon={Clock3} tone="blue" hint="Pending, paid or approved" />
            <StatCard label="Completed" value={stats?.completedAppointments ?? 0} icon={CheckCircle2} tone="emerald" hint="Consultations finished" />
            <StatCard label="Verified spent" value={formatBdtFromPaisa(stats?.totalSpent || 0)} icon={Wallet} tone="amber" hint={`${stats?.verifiedPaymentsCount ?? 0} verified payment(s)`} />
          </>
        )}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent appointments</h2>
              <p className="mt-1 text-sm text-slate-500">Your latest booking activity and status.</p>
            </div>
            <Link href="/patient/appointments" className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800">
              View all <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="p-5 space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />)}</div>
          ) : appointments.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                <CalendarClock className="size-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">No appointments yet</h3>
              <p className="mt-2 text-sm text-slate-600">Book a doctor to get started.</p>
              <Link href="/doctors" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700">
                <Search className="size-4" aria-hidden="true" /> Find a doctor
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Doctor</th>
                    <th className="px-5 py-3 font-semibold">Date & time</th>
                    <th className="px-5 py-3 font-semibold">Fee</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-900">{a.doctorName}</p>
                        <p className="text-xs text-slate-500">{a.specialization}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        <p>{formatDate(a.appointmentDate)}</p>
                        <p className="text-xs text-slate-500">{a.slot} UTC</p>
                      </td>
                      <td className="px-5 py-4 text-slate-700">৳{a.consultationFee}</td>
                      <td className="px-5 py-4"><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">Payment history</h2>
            <p className="mt-1 text-sm text-slate-500">Verified Stripe payments from your account.</p>
          </div>
          {loading ? (
            <div className="p-5 space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />)}</div>
          ) : payments.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <CreditCard className="mx-auto size-8 text-slate-300" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-900">No payments yet</p>
              <p className="mt-1 text-sm text-slate-500">Payments you complete will appear here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {payments.map((p) => (
                <li key={p.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{formatBdtFromPaisa(p.amount)} <span className="text-slate-400 font-normal">{p.currency?.toUpperCase()}</span></p>
                      <p className="mt-1 text-xs text-slate-500">{p.paidAt ? formatDate(p.paidAt.slice(0,10)) : formatDate(p.createdAt?.slice(0,10) || "")}</p>
                    </div>
                    <span className={cnBadge(p.status)}>{p.status}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-slate-100 px-5 py-4">
            <Link href="/patient/appointments" className="text-sm font-medium text-teal-700 hover:text-teal-800">
              Manage appointments & payments →
            </Link>
          </div>
        </section>
      </div>

      <div className="mt-6 rounded-2xl border border-teal-100 bg-gradient-to-r from-teal-600 to-cyan-700 p-6 text-white">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Need to see a specialist?</h2>
            <p className="mt-1 text-sm text-teal-50/90">Browse verified doctors and book a slot in minutes.</p>
          </div>
          <Link href="/doctors" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50">
            Find a doctor <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}

function cnBadge(status) {
  const base = "inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ";
  if (status === "paid") return base + "bg-emerald-50 text-emerald-700";
  if (status === "pending") return base + "bg-amber-50 text-amber-700";
  if (status === "failed" || status === "amount_mismatch") return base + "bg-rose-50 text-rose-700";
  return base + "bg-slate-100 text-slate-600";
}
