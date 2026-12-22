import Link from "next/link";
import { AlertCircle, CheckCircle2, LoaderCircle, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";

export function AuthLoading({ label = "Loading..." }) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gradient-to-br from-teal-50 via-white to-sky-50 px-4 text-center"
      role="status"
      aria-live="polite"
    >
      <LoaderCircle className="size-8 animate-spin text-teal-600" aria-hidden="true" />
      <p className="text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}

export function AuthAlert({ tone = "error", children }) {
  const isError = tone === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm",
        isError
          ? "border-red-200 bg-red-50 text-red-800"
          : "border-teal-200 bg-teal-50 text-teal-900"
      )}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      )}
      <span className="leading-5">{children}</span>
    </div>
  );
}

export function FormField({ id, label, error, hint, className, ...props }) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(
          "h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors outline-none focus:border-teal-600 focus:ring-3 focus:ring-teal-600/15 aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus:ring-red-500/15",
          className
        )}
        {...props}
      />
      {hint && !error ? (
        <p id={hintId} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-teal-50 via-white to-sky-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-7 flex items-center justify-center gap-2.5 text-teal-800 transition-opacity hover:opacity-80"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <Stethoscope className="size-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-semibold tracking-tight">MediBridge</span>
        </Link>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-teal-900/5 sm:p-8">
          <div className="mb-6 space-y-1.5 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {title}
            </h1>
            {subtitle ? (
              <p className="text-sm leading-6 text-slate-600">{subtitle}</p>
            ) : null}
          </div>

          {children}
        </div>

        {footer ? (
          <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>
        ) : null}
      </div>
    </main>
  );
}
