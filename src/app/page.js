"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck2,
  Clock3,
  HeartPulse,
  Search,
  ShieldCheck,
  Stethoscope,
  UserRound,
  BadgeCheck,
  Sparkles,
  Phone,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/components/auth/AuthProvider";
import { ROLE_LABELS, getDashboardPath } from "@/lib/auth";
import { apiRequest } from "@/lib/api";
import { formatBdt } from "@/lib/format";

const SPECIALTY_ICONS = {
  Cardiology: HeartPulse,
  General: Stethoscope,
  Pediatrics: UserRound,
  default: Sparkles,
};

function pickIcon(name) {
  for (const key of Object.keys(SPECIALTY_ICONS)) {
    if (key !== "default" && name?.toLowerCase().includes(key.toLowerCase())) return SPECIALTY_ICONS[key];
  }
  return SPECIALTY_ICONS.default;
}

export default function Home() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [statsRes, doctorsRes] = await Promise.all([
          apiRequest("/api/stats/public"),
          apiRequest("/api/doctors?limit=6&sortBy=experience&order=desc"),
        ]);
        if (!active) return;
        setStats(statsRes.stats || null);
        setDoctors(doctorsRes.doctors || []);
      } catch {
        // homepage should still render gracefully
      } finally {
        if (active) setLoadingData(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const specialties = Array.from(
    new Map(
      doctors
        .filter((d) => d.specialization)
        .map((d) => [d.specialization.toLowerCase(), d.specialization])
    ).values()
  ).slice(0, 6);

  const onSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/doctors?search=${encodeURIComponent(q)}` : "/doctors");
  };

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-teal-800">
            <span className="flex size-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
              <Stethoscope className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight">MediBridge</span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
            <a href="#specialties" className="text-sm font-medium text-slate-600 hover:text-teal-700">Specialties</a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-teal-700">How it works</a>
            <Link href="/doctors" className="text-sm font-medium text-slate-600 hover:text-teal-700">Find Doctors</Link>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            {isLoading ? (
              <span className="text-sm text-slate-500">Loading...</span>
            ) : user ? (
              <Link href={getDashboardPath(user.role)} className={buttonVariants({ size: "sm" })}>
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className={buttonVariants({ variant: "outline", size: "sm" })}>Sign in</Link>
                <Link href="/register" className={buttonVariants({ size: "sm" })}>Get started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-50 via-white to-cyan-50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(20,184,166,0.12),_transparent_45%),radial-gradient(circle_at_bottom_left,_rgba(14,116,144,0.10),_transparent_40%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-teal-800 shadow-sm">
              <HeartPulse className="size-3.5" aria-hidden="true" />
              Trusted healthcare, simplified
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Book the right doctor,
              <span className="text-teal-700"> without the hassle.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              MediBridge connects patients with verified doctors. Browse specialists, check availability, book appointments, and pay securely — all in one place.
            </p>

            <form onSubmit={onSearch} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <label className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by doctor name..."
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white py-2 pl-11 pr-4 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                />
              </label>
              <Button type="submit" size="lg" className="h-12 px-6">
                Find a doctor
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-teal-700" aria-hidden="true" />Secure payments</span>
              <span className="inline-flex items-center gap-2"><BadgeCheck className="size-4 text-teal-700" aria-hidden="true" />Verified doctors</span>
              <span className="inline-flex items-center gap-2"><Clock3 className="size-4 text-teal-700" aria-hidden="true" />Easy scheduling</span>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-xl shadow-teal-900/5 backdrop-blur sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-teal-700">Care you can count on</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Healthcare made simple</h2>
                </div>
                <div className="flex size-12 items-center justify-center rounded-2xl bg-teal-600 text-white">
                  <Stethoscope className="size-6" aria-hidden="true" />
                </div>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  { label: "Doctors on platform", value: stats?.totalDoctors ?? (loadingData ? "—" : 0), icon: Stethoscope },
                  { label: "Specialties", value: stats?.totalSpecializations ?? (loadingData ? "—" : 0), icon: Sparkles },
                  { label: "Appointments served", value: stats?.servedAppointments ?? (loadingData ? "—" : 0), icon: CalendarCheck2 },
                  { label: "Registered patients", value: stats?.totalPatients ?? (loadingData ? "—" : 0), icon: UserRound },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-white text-teal-700 shadow-sm">
                          <Icon className="size-5" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-2xl font-semibold text-slate-900">{item.value}</p>
                          <p className="text-xs text-slate-500">{item.label}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 rounded-2xl bg-teal-600 p-5 text-white">
                <p className="text-sm font-medium text-teal-100">Ready to get started?</p>
                <p className="mt-1 text-lg font-semibold">Find a doctor and book your visit today.</p>
                <Link href="/doctors" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50">
                  Browse doctors <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialties */}
      <section id="specialties" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-700">Medical specialties</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Care across the specialties you need</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">Explore doctors by specialty. These categories come from real doctor profiles on MediBridge.</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(specialties.length > 0 ? specialties : ["General Medicine", "Cardiology", "Pediatrics"]).map((name) => {
            const Icon = pickIcon(name);
            return (
              <Link key={name} href={`/doctors?specialization=${encodeURIComponent(name)}`} className="group rounded-2xl border border-teal-100 bg-gradient-to-br from-white to-teal-50/50 p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 transition group-hover:bg-teal-600 group-hover:text-white">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{name}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">Find trusted {name.toLowerCase()} doctors and book an available appointment.</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-teal-700">Explore <ArrowRight className="size-4" aria-hidden="true" /></span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured doctors */}
      <section className="bg-slate-50/80 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-700">Featured doctors</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Meet experienced specialists</h2>
              <p className="mt-4 text-base leading-7 text-slate-600">Real doctor profiles from our platform. View details and book an available slot.</p>
            </div>
            <Link href="/doctors" className={buttonVariants({ variant: "outline" })}>View all doctors</Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {loadingData ? (
              Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white" />)
            ) : doctors.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <Stethoscope className="mx-auto size-10 text-slate-300" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900">No doctor profiles yet</h3>
                <p className="mt-2 text-sm text-slate-600">Doctors will appear here once profiles are created.</p>
              </div>
            ) : (
              doctors.slice(0, 6).map((doctor) => (
                <Link key={doctor.id} href={`/doctors/${doctor.id}`} className="group rounded-2xl border border-cyan-100 bg-gradient-to-br from-white to-cyan-50/40 p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-100 to-cyan-100 text-lg font-semibold text-teal-800">
                        {(doctor.name || "D").slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900 group-hover:text-teal-800">{doctor.name}</h3>
                        <p className="text-sm font-medium text-teal-700">{doctor.specialization}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">{doctor.experience || 0}+ yrs experience</span>
                    <span className="rounded-full bg-teal-50 px-3 py-1 font-medium text-teal-800">{formatBdt(doctor.consultationFee)}</span>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-600 line-clamp-2">
                    {doctor.bio || `Consult with ${doctor.name} for ${doctor.specialization?.toLowerCase() || "medical"} care.`}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-teal-700">
                    View profile <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-700">How it works</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Book care in three simple steps</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">A clear process designed for patients and doctors.</p>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {[
            { step: "01", title: "Find your doctor", desc: "Search by name or specialty and compare experience and consultation fees.", icon: Search },
            { step: "02", title: "Book an appointment", desc: "Choose an available slot that fits your schedule and confirm your booking.", icon: CalendarCheck2 },
            { step: "03", title: "Pay securely", desc: "Complete payment through Stripe Checkout and track your appointment status.", icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="relative rounded-2xl border border-sky-100 bg-gradient-to-br from-white to-sky-50/40 p-7 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <span className="text-4xl font-semibold text-slate-100">{item.step}</span>
                </div>
                <h3 className="mt-6 text-xl font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Benefits / useful info */}
      <section className="bg-slate-900 py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-300">Why MediBridge</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Built for patients, doctors, and clinics</h2>
            <p className="mt-4 text-base leading-7 text-slate-300">
              MediBridge keeps the important things simple: real doctor profiles, clear availability, secure payments, and role-based dashboards for every user.
            </p>
            <div className="mt-8 space-y-4">
              {[
                "Real-time appointment status tracking for patients and doctors.",
                "Secure Stripe-hosted checkout with server-side verification.",
                "Role-based access so each user sees only what they should.",
                "Clear consultation fees before you book.",
              ].map((text) => (
                <div key={text} className="flex items-start gap-3">
                  <BadgeCheck className="mt-0.5 size-5 shrink-0 text-teal-300" aria-hidden="true" />
                  <p className="text-sm leading-6 text-slate-200">{text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur sm:p-8">
            <h3 className="text-xl font-semibold">Patient tips before your visit</h3>
            <div className="mt-6 space-y-4">
              {[
                { title: "Check availability", desc: "Pick a slot that works for you and confirm the appointment details." },
                { title: "Prepare your notes", desc: "Write down symptoms, questions, and any current medications." },
                { title: "Pay securely", desc: "Use the Pay Now option for pending appointments to confirm payment." },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl bg-white/5 p-4">
                  <p className="font-medium text-white">{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-300">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="rounded-3xl bg-gradient-to-r from-teal-600 to-cyan-700 px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-100">Get started today</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Your next appointment is a few clicks away.</h2>
              <p className="mt-4 text-base leading-7 text-teal-50/90">Create an account, find the right specialist, and book with confidence.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/doctors" className={buttonVariants({ size: "lg", className: "bg-white text-teal-800 hover:bg-teal-50 h-11 px-7" })}>
                Find a doctor
              </Link>
              {!user ? (
                <Link href="/register" className={buttonVariants({ size: "lg", variant: "outline", className: "border-white/40 bg-transparent text-white hover:bg-white/10 h-11 px-7" })}>
                  Create account
                </Link>
              ) : (
                <Link href={getDashboardPath(user.role)} className={buttonVariants({ size: "lg", variant: "outline", className: "border-white/40 bg-transparent text-white hover:bg-white/10 h-11 px-7" })}>
                  Open dashboard
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5 text-teal-800">
              <span className="flex size-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                <Stethoscope className="size-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold tracking-tight">MediBridge</span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">
              MediBridge is a healthcare appointment platform connecting patients and doctors with secure booking and payment.
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
              <Phone className="size-4 text-teal-700" aria-hidden="true" />
              <span>Support: support@medibridge.local</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Platform</p>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li><Link href="/doctors" className="hover:text-teal-700">Find doctors</Link></li>
              <li><Link href="/login" className="hover:text-teal-700">Sign in</Link></li>
              <li><Link href="/register" className="hover:text-teal-700">Create account</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">For users</p>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li><span>Patients — book & pay securely</span></li>
              <li><span>Doctors — manage appointments</span></li>
              <li><span>Admins — oversee the platform</span></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-200">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>© {new Date().getFullYear()} MediBridge. All rights reserved.</p>
            <p>Built with secure, role-based access.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
