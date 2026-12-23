"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Shield, Stethoscope, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/AuthProvider";
import GuestOnly from "@/components/auth/GuestOnly";
import AuthShell, { AuthAlert, AuthLoading, FormField } from "@/components/auth/AuthShell";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { getAllowedRedirect } from "@/lib/auth";
import { ApiError } from "@/lib/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const cards = [
  { key: "patient", title: "Patient", desc: "Access your appointments and payments.", icon: UserRound },
  { key: "doctor", title: "Doctor", desc: "Manage your profile and appointments.", icon: Stethoscope },
  { key: "admin", title: "Admin", desc: "Manage users, doctors, and platform data.", icon: Shield },
];

function LoginForm() {
  const { login, loginWithGoogle, authError, clearAuthError } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const justRegistered = searchParams.get("registered") === "1";
  const asParam = searchParams.get("as");
  const initial = cards.some((c) => c.key === asParam) ? asParam : "patient";

  const [selectedRole, setSelectedRole] = useState(initial);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const isBusy = isSubmitting || isGoogleSubmitting;

  const validate = () => {
    const errors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) errors.email = "Email is required.";
    else if (!EMAIL_REGEX.test(trimmedEmail)) errors.email = "Please enter a valid email address.";
    if (!password) errors.password = "Password is required.";
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearAuthError();
    setFormError("");
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setIsSubmitting(true);
    try {
      const currentUser = await login(email, password);
      router.replace(getAllowedRedirect(nextParam, currentUser.role));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setFormError("Invalid email or password. Please try again.");
      else if (error instanceof ApiError && error.status === 403) setFormError(error.message);
      else if (error instanceof ApiError && error.status === 0) setFormError(error.message);
      else setFormError(error.message || "Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleCredential = async (credential) => {
    clearAuthError();
    setFormError("");
    setIsGoogleSubmitting(true);
    try {
      const currentUser = await loginWithGoogle(credential);
      router.replace(getAllowedRedirect(nextParam, currentUser.role));
    } catch (error) {
      setFormError(error.message || "Unable to sign in with Google. Please try again.");
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <GuestOnly>
      <AuthShell
        title="Welcome back"
        subtitle="Choose your role and sign in. Your actual access is determined by your account role."
        footer={<>New to MediBridge? <Link href="/register" className="font-semibold text-teal-700 hover:text-teal-800 hover:underline">Create an account</Link></>}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            const active = selectedRole === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => setSelectedRole(card.key)}
                className={`rounded-2xl border p-4 text-left transition ${active ? "border-teal-600 bg-teal-50 ring-2 ring-teal-600/10" : "border-slate-200 bg-white hover:border-teal-200 hover:bg-slate-50"}`}
                aria-pressed={active}
              >
                <div className={`flex size-10 items-center justify-center rounded-xl ${active ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">{card.title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{card.desc}</p>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-slate-500">Selected: <span className="font-medium capitalize text-slate-700">{selectedRole}</span> (UI choice only). You will be redirected by your real account role.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {justRegistered ? <AuthAlert tone="success">Your account has been created. Please sign in to continue.</AuthAlert> : null}
          {authError ? <AuthAlert>{authError}</AuthAlert> : null}
          {formError ? <AuthAlert>{formError}</AuthAlert> : null}

          <FormField id="login-email" label="Email" type="email" name="email" autoComplete="email" placeholder="you@example.com" value={email} disabled={isBusy} error={fieldErrors.email} onChange={(e) => { setEmail(e.target.value); if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined })); }} />
          <FormField id="login-password" label="Password" type="password" name="password" autoComplete="current-password" placeholder="Enter your password" value={password} disabled={isBusy} error={fieldErrors.password} onChange={(e) => { setPassword(e.target.value); if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined })); }} />

          <Button type="submit" size="lg" disabled={isBusy} className="h-11 w-full text-sm font-semibold">
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium uppercase tracking-wide text-slate-400">or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <GoogleSignInButton onCredential={handleGoogleCredential} busy={isBusy} />
      </AuthShell>
    </GuestOnly>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoading label="Loading sign in..." />}>
      <LoginForm />
    </Suspense>
  );
}
