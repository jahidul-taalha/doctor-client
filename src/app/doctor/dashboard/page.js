"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Plus,
  Stethoscope,
  Trash2,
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
import { useAuth } from "@/components/auth/AuthProvider";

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

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const emptyAvailability = () => ({ Sun: [], Mon: [], Tue: [], Wed: [], Thu: [], Fri: [], Sat: [] });

const toBdTime = (utcHHMM) => {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(utcHHMM || "");
  if (!m) return "";
  const total = (parseInt(m[1], 10) * 60 + parseInt(m[2], 10) + 6 * 60) % (24 * 60);
  const hh = String(Math.floor(total / 60)).padStart(2, "0");
  const mm = String(total % 60).padStart(2, "0");
  return `${hh}:${mm}`;
};

const normalizeAvailability = (value) => {
  const base = emptyAvailability();
  if (Array.isArray(value)) {
    // legacy array -> put into Sun as a safe fallback
    base.Sun = value.filter((s) => typeof s === "string");
    return base;
  }
  if (value && typeof value === "object") {
    for (const day of DAYS) {
      const slots = Array.isArray(value[day]) ? value[day].filter((s) => typeof s === "string") : [];
      base[day] = [...new Set(slots)].sort();
    }
  }
  return base;
};

export default function DoctorDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["doctor"]}>
      <DoctorDashboardContent />
    </ProtectedRoute>
  );
}

function DoctorDashboardContent() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyKey, setBusyKey] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    specialization: "",
    consultationFee: "",
    experience: "",
    qualifications: "",
    bio: "",
    availability: emptyAvailability(),
  });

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
    return () => { active = false; };
  }, [refreshKey]);

  useEffect(() => {
    let active = true;
    (async () => {
      setProfileLoading(true);
      setProfileError("");
      try {
        const res = await apiRequest("/api/doctors/me");
        if (!active) return;
        const d = res.doctor;
        setProfile(d);
        setForm({
          name: d.name || "",
          specialization: d.specialization || "",
          consultationFee: d.consultationFee ?? "",
          experience: d.experience ?? "",
          qualifications: Array.isArray(d.qualifications) ? d.qualifications.join(", ") : "",
          bio: d.bio || "",
          availability: normalizeAvailability(d.availability),
        });
      } catch (err) {
        if (!active) return;
        if (err.status === 404) {
          setProfile(null);
          setForm((f) => ({ ...f, name: user?.name || "" }));
        } else {
          setProfileError(err.message || "Unable to load doctor profile.");
        }
      } finally {
        if (active) setProfileLoading(false);
      }
    })();
    return () => { active = false; };
  }, [user?.name]);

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
      const statsRes = await apiRequest("/api/stats/dashboard");
      setStats(statsRes.stats || null);
    } catch (err) {
      setActionError(err.message || "Unable to update appointment.");
    } finally {
      setBusyKey("");
    }
  };

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const addSlot = (day) => {
    const input = document.getElementById(`slot-${day}`);
    const value = input?.value || "";
    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(value)) {
      setProfileError("Enter a valid 24-hour UTC time (HH:MM) before adding.");
      return;
    }
    setProfileError("");
    setForm((prev) => {
      const current = prev.availability[day] || [];
      if (current.includes(value)) return prev;
      return {
        ...prev,
        availability: { ...prev.availability, [day]: [...current, value].sort() },
      };
    });
    if (input) input.value = "";
  };

  const removeSlot = (day, slot) => {
    setForm((prev) => ({
      ...prev,
      availability: { ...prev.availability, [day]: (prev.availability[day] || []).filter((s) => s !== slot) },
    }));
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileMessage("");
    setProfileSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        specialization: form.specialization.trim(),
        consultationFee: Number(form.consultationFee),
        experience: Number(form.experience || 0),
        qualifications: form.qualifications.split(",").map((q) => q.trim()).filter(Boolean),
        bio: form.bio.trim(),
        availability: Object.fromEntries(DAYS.map((d) => [d, (form.availability[d] || []).filter(Boolean)])),
      };

      if (Number.isNaN(payload.consultationFee) || Number.isNaN(payload.experience)) {
        throw new Error("Consultation fee and experience must be valid numbers.");
      }

      let res;
      if (profile?.id) {
        res = await apiRequest(`/api/doctors/${profile.id}`, { method: "PUT", body: payload });
      } else {
        res = await apiRequest("/api/doctors", { method: "POST", body: payload });
      }

      setProfile(res.doctor);
      setProfileMessage(profile?.id ? "Doctor profile updated successfully." : "Doctor profile created successfully.");
      // refresh stats so hasProfile becomes true
      try {
        const statsRes = await apiRequest("/api/stats/dashboard");
        setStats(statsRes.stats || null);
      } catch { /* ignore */ }
    } catch (err) {
      setProfileError(err.message || "Unable to save doctor profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <DashboardShell
      title="Doctor overview"
      description="Manage your profile, appointment requests, and daily schedule."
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

      {!loading && stats && stats.hasProfile === false && !profile ? (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <p className="font-medium">Doctor profile not created yet</p>
          <p className="mt-1">Create your doctor profile below so patients can find you and book appointments.</p>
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
                          <Button key={action.status} type="button" variant={action.variant} size="sm" disabled={busyKey === key} onClick={() => updateStatus(appointment.id, action.status)} className={action.status === "cancelled" ? "border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800" : ""}>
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
                  <p className="text-sm font-medium text-slate-900">Doctor profile</p>
                  <p className="text-xs text-slate-500">{profile ? "Profile is set up" : "Create your profile below"}</p>
                </div>
              </div>
            </div>
            <p className="text-xs leading-5 text-slate-500">You can only view and manage your own appointments. Status changes are validated by the server.</p>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">{profile ? "Edit doctor profile" : "Create doctor profile"}</h2>
          <p className="mt-1 text-sm text-slate-500">
            Set your public details and weekly availability. Availability times are saved in UTC (24-hour). Bangladesh time (UTC+6) is shown for convenience.
          </p>
        </div>

        <div className="p-5">
          {profileLoading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />)}</div>
          ) : (
            <form onSubmit={saveProfile} className="space-y-5">
              {profileError ? <AuthAlert>{profileError}</AuthAlert> : null}
              {profileMessage ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{profileMessage}</div> : null}

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Full name</span>
                  <input value={form.name} onChange={(e) => setField("name", e.target.value)} required className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Specialization</span>
                  <input value={form.specialization} onChange={(e) => setField("specialization", e.target.value)} required placeholder="e.g. Cardiology" className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Consultation fee (BDT)</span>
                  <input type="number" min="0" step="1" value={form.consultationFee} onChange={(e) => setField("consultationFee", e.target.value)} required className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Experience (years)</span>
                  <input type="number" min="0" max="70" step="1" value={form.experience} onChange={(e) => setField("experience", e.target.value)} className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20" />
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Qualifications (comma separated)</span>
                <input value={form.qualifications} onChange={(e) => setField("qualifications", e.target.value)} placeholder="MBBS, FCPS" className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20" />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Bio</span>
                <textarea value={form.bio} onChange={(e) => setField("bio", e.target.value)} rows={4} maxLength={2000} placeholder="Short professional bio..." className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20" />
              </label>

              <div>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-700">Weekly availability (UTC)</p>
                    <p className="mt-1 text-xs text-slate-500">Add 24-hour UTC slots per day. Example: 04:00 UTC = 10:00 BD (UTC+6).</p>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {DAYS.map((day) => (
                    <div key={day} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900">{day}</p>
                        <div className="flex items-center gap-2">
                          <input id={`slot-${day}`} type="time" className="h-9 rounded-lg border border-slate-300 px-2 text-sm" />
                          <Button type="button" variant="outline" size="sm" onClick={() => addSlot(day)}>
                            <Plus className="size-4" aria-hidden="true" /> Add
                          </Button>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(form.availability[day] || []).length === 0 ? (
                          <span className="text-xs text-slate-400">No slots</span>
                        ) : (form.availability[day] || []).map((slot) => (
                          <span key={`${day}-${slot}`} className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
                            <span className="font-medium">{slot} UTC</span>
                            <span className="text-slate-500">({toBdTime(slot)} BD)</span>
                            <button type="button" onClick={() => removeSlot(day, slot)} className="text-slate-500 hover:text-rose-600" aria-label={`Remove ${slot} from ${day}`}>
                              <Trash2 className="size-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button type="submit" disabled={profileSaving} className="bg-teal-600 text-white hover:bg-teal-700">
                  {profileSaving ? "Saving..." : profile ? "Save profile changes" : "Create doctor profile"}
                </Button>
                {profile?.id ? (
                  <Link href={`/doctors/${profile.id}`} className="text-sm font-medium text-teal-700 hover:text-teal-800">View public profile</Link>
                ) : null}
              </div>
            </form>
          )}
        </div>
      </section>
    </DashboardShell>
  );
}
