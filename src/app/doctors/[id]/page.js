"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Clock3,
  GraduationCap,
  MapPin,
  Stethoscope,
  Wallet,
} from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import { apiRequest, ApiError } from "@/lib/api";
import { useAuth } from "@/components/auth/AuthProvider";
import { AuthAlert, AuthLoading } from "@/components/auth/AuthShell";
import { Button, buttonVariants } from "@/components/ui/button";

const formatDate = (value) => {
  const date = new Date(`${value}T00:00:00Z`);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
};

const formatLongDate = (value) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3">
      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm">
        <Icon className="size-4" aria-hidden="true" />
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-1 text-sm font-medium text-slate-900">{value}</p>
      </div>
    </div>
  );
}

export default function DoctorDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const doctorId = params.id;

  const [doctor, setDoctor] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [reason, setReason] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [slotError, setSlotError] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setPageLoading(true);
      setError("");

      try {
        const [doctorData, availabilityData] = await Promise.all([
          apiRequest(`/api/doctors/${doctorId}`),
          apiRequest(`/api/appointments/availability/${doctorId}`),
        ]);

        if (!active) return;

        setDoctor(doctorData.doctor);
        setAvailability(availabilityData.availability || []);
        setSelectedDate(availabilityData.availability?.[0]?.date || "");
      } catch (err) {
        if (!active) return;
        setError(err.message || "Unable to load doctor details.");
      } finally {
        if (active) setPageLoading(false);
      }
    };

    if (doctorId) {
      load();
    }

    return () => {
      active = false;
    };
  }, [doctorId]);

  useEffect(() => {
    let active = true;

    const loadSlots = async () => {
      if (!selectedDate) {
        setSlots([]);
        return;
      }

      setSlotsLoading(true);
      setSlotError("");
      setSelectedSlot("");

      try {
        const data = await apiRequest(
          `/api/appointments/availability/${doctorId}?date=${encodeURIComponent(selectedDate)}`
        );
        if (!active) return;
        setSlots(data.slots || []);
      } catch (err) {
        if (!active) return;
        setSlotError(err.message || "Unable to load slots for this date.");
        setSlots([]);
      } finally {
        if (active) setSlotsLoading(false);
      }
    };

    loadSlots();

    return () => {
      active = false;
    };
  }, [doctorId, selectedDate]);

  const selectedDateLabel = useMemo(
    () => (selectedDate ? formatLongDate(selectedDate) : "Select a date"),
    [selectedDate]
  );

  const handleBook = async () => {
    setBookingError("");

    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/doctors/${doctorId}`)}`);
      return;
    }

    if (user.role !== "patient") {
      setBookingError("Only patient accounts can book appointments.");
      return;
    }

    if (!selectedDate || !selectedSlot) {
      setBookingError("Please select an available date and time slot.");
      return;
    }

    setBooking(true);

    try {
      const data = await apiRequest("/api/appointments", {
        method: "POST",
        body: {
          doctorId,
          appointmentDate: selectedDate,
          slot: selectedSlot,
          reason: reason.trim(),
        },
      });

      setConfirmation(data.appointment);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setBookingError("This slot was just booked by someone else. Please choose another slot.");
        // Refresh slots
        try {
          const refreshed = await apiRequest(
            `/api/appointments/availability/${doctorId}?date=${encodeURIComponent(selectedDate)}`
          );
          setSlots(refreshed.slots || []);
          setSelectedSlot("");
        } catch {
          // keep original error context
        }
      } else {
        setBookingError(err.message || "Unable to book this appointment.");
      }
    } finally {
      setBooking(false);
    }
  };

  if (pageLoading) {
    return <AuthLoading label="Loading doctor profile..." />;
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen bg-slate-50">
        <SiteHeader />
        <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
            <p className="font-medium">Unable to load doctor</p>
            <p className="mt-1">{error || "Doctor not found."}</p>
            <Link href="/doctors" className={buttonVariants({ variant: "outline", className: "mt-4" })}>
              Back to doctors
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (confirmation) {
    return (
      <div className="min-h-screen bg-slate-50">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-gradient-to-br from-teal-600 to-cyan-700 px-6 py-8 text-white sm:px-8">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-white/15">
                <BadgeCheck className="size-6" aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm font-medium text-teal-100">Appointment request received</p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Booking confirmed</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-teal-50/90">
                Your appointment has been created with status <span className="font-semibold">Pending</span>.
                You can track it from your appointments page.
              </p>
            </div>

            <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Doctor</p>
                <p className="mt-2 text-base font-semibold text-slate-900">{confirmation.doctorName}</p>
                <p className="mt-1 text-sm text-slate-600">{confirmation.specialization}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Appointment</p>
                <p className="mt-2 text-base font-semibold text-slate-900">{formatLongDate(confirmation.appointmentDate)}</p>
                <p className="mt-1 text-sm text-slate-600">{confirmation.slot} (UTC)</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Patient</p>
                <p className="mt-2 text-base font-semibold text-slate-900">{confirmation.patientName}</p>
                <p className="mt-1 text-sm text-slate-600">{confirmation.patientEmail}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Consultation fee</p>
                <p className="mt-2 text-base font-semibold text-slate-900">৳{confirmation.consultationFee}</p>
                <p className="mt-1 text-sm text-slate-600">You can pay from your appointments page if payment is required.</p>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-5 sm:flex-row sm:px-8">
              <Link href="/patient/appointments" className={buttonVariants({ className: "sm:w-auto" })}>
                View my appointments
              </Link>
              <Link href="/doctors" className={buttonVariants({ variant: "outline", className: "sm:w-auto" })}>
                Browse more doctors
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Link
          href="/doctors"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-teal-700"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to doctors
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="flex size-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-teal-600 to-cyan-600 text-xl font-semibold text-white shadow-sm">
                {doctor.name
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase())
                  .join("")}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-teal-800">
                    <Stethoscope className="size-3.5" aria-hidden="true" />
                    {doctor.specialization}
                  </p>
                  {doctor.isDemo ? <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-700">Demo profile</span> : null}
                </div>
                <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  {doctor.name}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                  {doctor.bio || "Experienced healthcare professional available for consultation on MediBridge."}
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <InfoRow icon={Clock3} label="Experience" value={`${doctor.experience || 0}+ years`} />
              <InfoRow icon={Wallet} label="Consultation fee" value={`৳${doctor.consultationFee}`} />
              <InfoRow
                icon={GraduationCap}
                label="Qualifications"
                value={
                  Array.isArray(doctor.qualifications) && doctor.qualifications.length > 0
                    ? doctor.qualifications.join(", ")
                    : "Not specified"
                }
              />
              <InfoRow icon={MapPin} label="Appointment mode" value="In-clinic / online (as arranged)" />
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <h2 className="text-sm font-semibold text-slate-900">About the doctor</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {doctor.bio ||
                  "This doctor has not added a detailed bio yet. You can still review their specialization, experience, consultation fee, and available slots before booking."}
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Book appointment</p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">Choose a slot</h2>
                <p className="mt-1 text-sm text-slate-600">Select a date and available time.</p>
              </div>
              <div className="rounded-xl bg-teal-50 px-3 py-2 text-right">
                <p className="text-[11px] font-medium uppercase tracking-wide text-teal-700">Fee</p>
                <p className="text-sm font-semibold text-teal-900">৳{doctor.consultationFee}</p>
              </div>
            </div>

            {!authLoading && !user ? (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Please{" "}
                <Link href={`/login?next=${encodeURIComponent(`/doctors/${doctorId}`)}`} className="font-semibold underline underline-offset-2">
                  sign in as a patient
                </Link>{" "}
                to confirm a booking.
              </div>
            ) : null}

            {!authLoading && user && user.role !== "patient" ? (
              <div className="mt-5">
                <AuthAlert>Only patient accounts can book appointments. You are signed in as {user.role}.</AuthAlert>
              </div>
            ) : null}

            <div className="mt-6">
              <p className="text-sm font-medium text-slate-900">Available dates</p>
              {availability.length === 0 ? (
                <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm text-slate-600">
                  No appointment slots are currently available for this doctor. Please check back later.
                </div>
              ) : (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {availability.map((day) => {
                    const active = day.date === selectedDate;
                    return (
                      <button
                        key={day.date}
                        type="button"
                        onClick={() => setSelectedDate(day.date)}
                        className={[
                          "min-w-24 rounded-xl border px-3 py-3 text-left transition",
                          active
                            ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                            : "border-slate-200 bg-white text-slate-700 hover:border-teal-200 hover:bg-teal-50",
                        ].join(" ")}
                      >
                        <span className={["block text-[11px] font-medium uppercase tracking-wide", active ? "text-teal-100" : "text-slate-500"].join(" ")}>
                          {day.day}
                        </span>
                        <span className="mt-1 block text-sm font-semibold">{formatDate(day.date)}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-900">Available time slots</p>
                <p className="text-xs text-slate-500">{selectedDate ? formatDate(selectedDate) : ""}</p>
              </div>

              {slotError ? <div className="mt-3"><AuthAlert>{slotError}</AuthAlert></div> : null}

              {slotsLoading ? (
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100" />
                  ))}
                </div>
              ) : null}

              {!slotsLoading && selectedDate && slots.length === 0 ? (
                <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm text-slate-600">
                  No slots are available on this date.
                </div>
              ) : null}

              {!slotsLoading && slots.length > 0 ? (
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {slots.map((slot) => {
                    const active = selectedSlot === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={slot.isBooked}
                        onClick={() => setSelectedSlot(slot.time)}
                        className={[
                          "h-10 rounded-lg border text-sm font-medium transition",
                          slot.isBooked
                            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"
                            : active
                              ? "border-teal-600 bg-teal-600 text-white"
                              : "border-slate-200 bg-white text-slate-700 hover:border-teal-200 hover:bg-teal-50",
                        ].join(" ")}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div className="mt-6">
              <label htmlFor="reason" className="block text-sm font-medium text-slate-900">
                Reason for visit <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={500}
                rows={3}
                placeholder="Briefly describe your concern..."
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-3 focus:ring-teal-600/10"
              />
              <p className="mt-1 text-xs text-slate-500">{reason.length}/500</p>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Booking summary</p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500">Doctor</dt>
                  <dd className="font-medium text-slate-900">{doctor.name}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500">Date</dt>
                  <dd className="font-medium text-slate-900">{selectedDate ? formatDate(selectedDate) : "Not selected"}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500">Time</dt>
                  <dd className="font-medium text-slate-900">{selectedSlot || "Not selected"}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-2">
                  <dt className="text-slate-500">Fee</dt>
                  <dd className="font-semibold text-slate-900">৳{doctor.consultationFee}</dd>
                </div>
              </dl>
            </div>

            {bookingError ? <div className="mt-4"><AuthAlert>{bookingError}</AuthAlert></div> : null}

            <Button
              type="button"
              size="lg"
              className="mt-5 h-11 w-full"
              onClick={handleBook}
              disabled={booking || authLoading || !selectedDate || !selectedSlot || (user && user.role !== "patient")}
            >
              <CalendarDays className="size-4" aria-hidden="true" />
              {booking ? "Confirming booking..." : "Confirm appointment"}
            </Button>

            <p className="mt-3 text-center text-xs leading-5 text-slate-500">
              By confirming, you request this slot. The appointment starts as <span className="font-medium text-slate-700">Pending</span>.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
