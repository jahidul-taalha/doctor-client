"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  CalendarClock,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { ROLE_LABELS, getDashboardPath } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const iconMap = {
  overview: LayoutDashboard,
  appointments: CalendarClock,
  payments: CreditCard,
  users: Users,
  doctors: Stethoscope,
  activity: Activity,
  admin: Shield,
};

function NavLinks({ navItems, pathname, onNavigate }) {
  return (
    <nav className="space-y-1.5" aria-label="Dashboard navigation">
      {navItems.map((item) => {
        const Icon = iconMap[item.icon] || LayoutDashboard;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
              active
                ? "bg-teal-600 text-white shadow-sm shadow-teal-600/20"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            <Icon className="size-4.5 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function DashboardShell({ title, description, navItems = [], children }) {
  const pathname = usePathname();
  const { user, logout, isLoggingOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
          <div className="border-b border-slate-100 px-6 py-5">
            <Link href="/" className="flex items-center gap-2.5 text-teal-800">
              <span className="flex size-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
                <Stethoscope className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-base font-semibold tracking-tight">MediBridge</p>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">Healthcare</p>
              </div>
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Workspace
            </p>
            <NavLinks navItems={navItems} pathname={pathname} />
          </div>

          <div className="border-t border-slate-100 p-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-800">
                  {(user?.name || "U").slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
                  <p className="text-xs text-slate-500">{ROLE_LABELS[user?.role] || "User"}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                disabled={isLoggingOut}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                <LogOut className="size-4" aria-hidden="true" />
                {isLoggingOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          </div>
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
            <button className="absolute inset-0 bg-slate-900/40" aria-label="Close menu" onClick={() => setMobileOpen(false)} />
            <aside className="absolute inset-y-0 left-0 flex w-[min(20rem,calc(100vw-2rem))] flex-col border-r border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <Link href="/" className="flex items-center gap-2 text-teal-800" onClick={() => setMobileOpen(false)}>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-teal-600 text-white">
                    <Stethoscope className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="text-base font-semibold">MediBridge</span>
                </Link>
                <button type="button" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close menu">
                  <X className="size-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-5">
                <NavLinks navItems={navItems} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
              </div>
              <div className="border-t border-slate-100 p-4">
                <p className="mb-2 truncate text-sm font-medium text-slate-900">{user?.name}</p>
                <Button type="button" variant="outline" className="w-full" onClick={logout} disabled={isLoggingOut}>
                  <LogOut className="size-4" aria-hidden="true" />
                  {isLoggingOut ? "Signing out..." : "Sign out"}
                </Button>
              </div>
            </aside>
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
            <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open menu"
                >
                  <Menu className="size-5" />
                </button>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                    {ROLE_LABELS[user?.role] || "Dashboard"}
                  </p>
                  <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{title}</h1>
                </div>
              </div>
              <Link
                href={getDashboardPath(user?.role)}
                className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 sm:inline-flex"
              >
                <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
                {user?.email}
              </Link>
            </div>
          </header>

          <main className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {description ? <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-600">{description}</p> : null}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
