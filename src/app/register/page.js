"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Stethoscope, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import GuestOnly from "@/components/auth/GuestOnly";
import { useAuth } from "@/components/auth/AuthProvider";
import AuthShell, { AuthAlert, AuthLoading, FormField } from "@/components/auth/AuthShell";
import { apiRequest, ApiError } from "@/lib/api";
import { getAllowedRedirect } from "@/lib/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const cards = [
  { key: "patient", title: "Patient", desc: "Book appointments and manage your care.", icon: UserRound },
  { key: "doctor", title: "Doctor", desc: "Request doctor access (admin approval required).", icon: Stethoscope },
  { key: "admin", title: "Admin", desc: "Admins are created by system setup, not public signup.", icon: Shield },
];

function RegisterForm() {
  const { login } = useAuth();
  const router = useRouter();
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const errors = {};
    const name = form.name.trim();
    const email = form.email.trim();
    if (name.length < 2 || name.length > 100) errors.name = "Name must be between 2 and 100 characters.";
    if (!email) errors.email = "Email is required.";
    else if (!EMAIL_REGEX.test(email)) errors.email = "Please enter a valid email address.";
    if (form.password.length < 8) errors.password = "Password must be at least 8 characters long.";
    if (!form.confirmPassword) errors.confirmPassword = "Please confirm your password.";
    else if (form.confirmPassword !== form.password) errors.confirmPassword = "Passwords do not match.";
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccess("");
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setIsSubmitting(true);
    try {
      const body = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        ...(selected === "doctor" ? { accountType: "doctor" } : {}),
      };
      const data = await apiRequest("/api/auth/register", { method: "POST", body });
      if (selected === "doctor") {
        setSuccess(data.message || "Account created. Your doctor access request is pending admin approval.");
        setForm({ name: "", email: "", password: "", confirmPassword: "" });
      } else {
        try {
          const currentUser = await login(body.email, body.password);
          router.replace(getAllowedRedirect(null, currentUser.role));
        } catch {
          router.replace("/login?registered=1");
        }
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setFormError("An account with this email already exists. Please sign in instead.");
      else if (error instanceof ApiError && error.status === 0) setFormError(error.message);
      else setFormError(error.message || "Unable to create your account right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GuestOnly>
      <AuthShell
        title="Create your account"
        subtitle="Choose your account type to get started."
        footer={<>Already have an account? <Link href="/login" className="font-semibold text-teal-700 hover:text-teal-800 hover:underline">Sign in</Link></>}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            const active = selected === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => { setSelected(card.key); setFormError(""); setSuccess(""); }}
                className={`rounded-2xl border p-4 text-left transition ${active ? "border-teal-600 bg-teal-50 ring-2 ring-teal-600/10" : "border-slate-200 bg-white hover:border-teal-200 hover:bg-slate-50"}`}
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

        {!selected ? (
          <p className="mt-5 text-sm text-slate-600">Select a role card above to continue.</p>
        ) : null}

        {selected === "admin" ? (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-900">
            <p className="font-medium">Admin accounts are not created by public registration.</p>
            <p className="mt-1">An admin account is set up by system configuration. If you already have an admin account, sign in.</p>
            <Link href="/login?as=admin" className="mt-3 inline-flex font-semibold text-teal-700 hover:text-teal-800 hover:underline">Go to admin sign in</Link>
          </div>
        ) : null}

        {(selected === "patient" || selected === "doctor") ? (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {formError ? <AuthAlert>{formError}</AuthAlert> : null}
            {success ? <AuthAlert tone="success">{success} <Link href="/login" className="font-semibold underline">Sign in</Link></AuthAlert> : null}

            {selected === "doctor" ? (
              <div className="rounded-xl border border-teal-100 bg-teal-50/70 px-4 py-3 text-sm text-teal-900">
                <p className="font-medium">Doctor registration request</p>
                <p className="mt-1 text-teal-800/90">Your account will be created as a patient first. An admin must approve and grant the Doctor role before doctor access is active.</p>
              </div>
            ) : null}

            <FormField id="register-name" label="Full name" type="text" name="name" autoComplete="name" placeholder="Your full name" value={form.name} error={fieldErrors.name} onChange={(e) => updateField("name", e.target.value)} />
            <FormField id="register-email" label="Email" type="email" name="email" autoComplete="email" placeholder="you@example.com" value={form.email} error={fieldErrors.email} onChange={(e) => updateField("email", e.target.value)} />
            <FormField id="register-password" label="Password" type="password" name="password" autoComplete="new-password" placeholder="At least 8 characters" hint="Use at least 8 characters." value={form.password} error={fieldErrors.password} onChange={(e) => updateField("password", e.target.value)} />
            <FormField id="register-confirm-password" label="Confirm password" type="password" name="confirmPassword" autoComplete="new-password" placeholder="Re-enter your password" value={form.confirmPassword} error={fieldErrors.confirmPassword} onChange={(e) => updateField("confirmPassword", e.target.value)} />

            <Button type="submit" size="lg" disabled={isSubmitting} className="h-11 w-full text-sm font-semibold">
              {isSubmitting ? "Creating account..." : selected === "doctor" ? "Submit doctor request" : "Create patient account"}
            </Button>
          </form>
        ) : null}
      </AuthShell>
    </GuestOnly>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthLoading label="Loading registration..." />}>
      <RegisterForm />
    </Suspense>
  );
}
