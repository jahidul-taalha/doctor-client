import Link from "next/link";
import { ArrowRight, BadgeDollarSign, Clock3, GraduationCap, Stethoscope } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const getInitials = (name = "Doctor") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "DR";

export default function DoctorCard({ doctor }) {
  const specialties = Array.isArray(doctor.qualifications)
    ? doctor.qualifications.slice(0, 2)
    : [];

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-teal-100/80 bg-gradient-to-br from-white via-teal-50/30 to-cyan-50/40 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-lg hover:shadow-teal-900/5">
      <div className="flex items-start gap-4">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-cyan-600 text-sm font-semibold tracking-wide text-white shadow-sm">
          {getInitials(doctor.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-teal-800">
            <Stethoscope className="size-3" aria-hidden="true" />
            {doctor.specialization}
          </p>
          <h3 className="mt-2 truncate text-lg font-semibold tracking-tight text-slate-900">
            {doctor.name}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {doctor.experience || 0}+ years of experience
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-slate-50 px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <BadgeDollarSign className="size-3.5 text-teal-700" aria-hidden="true" />
            Consultation
          </p>
          <p className="mt-1 font-semibold text-slate-900">৳{doctor.consultationFee}</p>
        </div>
        <div className="rounded-xl bg-slate-50 px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Clock3 className="size-3.5 text-teal-700" aria-hidden="true" />
            Availability
          </p>
          <p className="mt-1 font-semibold text-slate-900">
            {Array.isArray(doctor.availability)
              ? `${doctor.availability.length} slots`
              : `${Object.keys(doctor.availability || {}).length} days`}
          </p>
        </div>
      </div>

      <div className="mt-4 min-h-10">
        {specialties.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {specialties.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-600"
              >
                <GraduationCap className="size-3 text-slate-400" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Profile details available on the doctor page.</p>
        )}
      </div>

      <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">
        {doctor.bio || "Trusted MediBridge specialist. View profile to see available appointment slots and book a visit."}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-2">
          <p className="text-xs text-slate-500">Verified profile</p>
          {doctor.isDemo ? <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">Demo</span> : null}
        </div>
        <Link
          href={`/doctors/${doctor.id}`}
          className={buttonVariants({ size: "sm", className: "gap-1.5" })}
        >
          View profile
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
