"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import GuestOnly from "@/components/auth/GuestOnly";
import AuthShell, { AuthAlert, AuthLoading, FormField } from "@/components/auth/AuthShell";
import { apiRequest, ApiError } from "@/lib/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = () => {
    const errors = {};
    const name = form.name.trim();
    const email = form.email.trim();

    if (name.length < 2 || name.length > 100) {
      errors.name = "Name must be between 2 and 100 characters.";
    }

    if (!email) {
      errors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (form.password.length < 8) {
      errors.password = "Password must be at least 8 characters long.";
    }

    if (!form.confirmPassword) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (form.confirmPassword !== form.password) {
      errors.confirmPassword = "Passwords do not match.";
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const errors = validate();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Public registration always creates a patient account; the role is set by the backend.
      await apiRequest("/api/auth/register", {
        method: "POST",
        body: {
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        },
      });

      router.replace("/login?registered=1");
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setFormError("An account with this email already exists. Please sign in instead.");
      } else if (error instanceof ApiError && error.status === 400) {
        setFormError(error.message);
      } else if (error instanceof ApiError && error.status === 0) {
        setFormError(error.message);
      } else {
        setFormError(error.message || "Unable to create your account right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GuestOnly>
      <AuthShell
        title="Create your account"
        subtitle="Register as a patient to book appointments with trusted doctors."
        footer={
          <>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
            >
              Sign in
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError ? <AuthAlert>{formError}</AuthAlert> : null}

          <div className="rounded-xl border border-teal-100 bg-teal-50/70 px-4 py-3 text-sm text-teal-900">
            <p className="font-medium">Doctor account?</p>
            <p className="mt-1 text-teal-800/90">Register with your email first. After that, an admin can grant the Doctor role from the admin Users page.</p>
          </div>

          <FormField
            id="register-name"
            label="Full name"
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Your full name"
            value={form.name}
            error={fieldErrors.name}
            onChange={(event) => updateField("name", event.target.value)}
          />

          <FormField
            id="register-email"
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            error={fieldErrors.email}
            onChange={(event) => updateField("email", event.target.value)}
          />

          <FormField
            id="register-password"
            label="Password"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            hint="Use at least 8 characters."
            value={form.password}
            error={fieldErrors.password}
            onChange={(event) => updateField("password", event.target.value)}
          />

          <FormField
            id="register-confirm-password"
            label="Confirm password"
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={form.confirmPassword}
            error={fieldErrors.confirmPassword}
            onChange={(event) => updateField("confirmPassword", event.target.value)}
          />

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="h-11 w-full text-sm font-semibold"
          >
            {isSubmitting ? "Creating account..." : "Create patient account"}
          </Button>
        </form>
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
