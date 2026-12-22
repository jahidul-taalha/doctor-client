"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/AuthProvider";
import GuestOnly from "@/components/auth/GuestOnly";
import AuthShell, { AuthAlert, AuthLoading, FormField } from "@/components/auth/AuthShell";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { getAllowedRedirect } from "@/lib/auth";
import { ApiError } from "@/lib/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginForm() {
  const { login, loginWithGoogle, authError, clearAuthError } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const justRegistered = searchParams.get("registered") === "1";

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

    if (!trimmedEmail) {
      errors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearAuthError();
    setFormError("");

    const errors = validate();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const currentUser = await login(email, password);
      router.replace(getAllowedRedirect(nextParam, currentUser.role));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setFormError("Invalid email or password. Please try again.");
      } else if (error instanceof ApiError && error.status === 403) {
        setFormError(error.message);
      } else if (error instanceof ApiError && error.status === 0) {
        setFormError(error.message);
      } else {
        setFormError(error.message || "Unable to sign in right now. Please try again.");
      }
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
      setFormError(
        error.message || "Unable to sign in with Google. Please try again."
      );
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <GuestOnly>
      <AuthShell
        title="Welcome back"
        subtitle="Sign in to your MediBridge account to continue."
        footer={
          <>
            New to MediBridge?{" "}
            <Link
              href="/register"
              className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
            >
              Create a patient account
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {justRegistered ? (
            <AuthAlert tone="success">
              Your patient account has been created. Please sign in to continue.
            </AuthAlert>
          ) : null}

          {authError ? <AuthAlert>{authError}</AuthAlert> : null}
          {formError ? <AuthAlert>{formError}</AuthAlert> : null}

          <FormField
            id="login-email"
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            disabled={isBusy}
            error={fieldErrors.email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
          />

          <FormField
            id="login-password"
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            disabled={isBusy}
            error={fieldErrors.password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
          />

          <Button
            type="submit"
            size="lg"
            disabled={isBusy}
            className="h-11 w-full text-sm font-semibold"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
            or
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <GoogleSignInButton
          onCredential={handleGoogleCredential}
          busy={isBusy}
        />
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
