"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarSearch, Search, SlidersHorizontal, Stethoscope } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import DoctorCard from "@/components/doctors/DoctorCard";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { AuthLoading } from "@/components/auth/AuthShell";

const SPECIALIZATIONS = [
  "All specialties",
  "General Physician",
  "General Medicine",
  "Cardiologist",
  "Cardiology",
  "Neurologist",
  "Neurology",
  "Dermatologist",
  "Dermatology",
  "Pediatrician",
  "Pediatrics",
  "Orthopedic",
  "Orthopedics",
  "Gynecologist",
  "Dentist",
  "Psychiatrist",
  "Psychiatry",
];

function useDebouncedValue(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start gap-4">
        <div className="size-14 rounded-2xl bg-slate-200" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-24 rounded-full bg-slate-200" />
          <div className="h-5 w-40 rounded bg-slate-200" />
          <div className="h-4 w-28 rounded bg-slate-100" />
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="h-16 rounded-xl bg-slate-100" />
        <div className="h-16 rounded-xl bg-slate-100" />
      </div>
      <div className="mt-4 h-4 w-full rounded bg-slate-100" />
      <div className="mt-2 h-4 w-4/5 rounded bg-slate-100" />
      <div className="mt-6 h-9 w-full rounded-lg bg-slate-100" />
    </div>
  );
}

function DoctorsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const debouncedSearch = useDebouncedValue(searchInput);
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 9, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const query = useMemo(() => {
    const params = new URLSearchParams();
    const search = (searchParams.get("search") || "").trim();
    const specialization = searchParams.get("specialization") || "";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const order = searchParams.get("order") || "desc";
    const page = searchParams.get("page") || "1";

    if (search) params.set("search", search);
    if (specialization && specialization !== "All specialties") params.set("specialization", specialization);
    params.set("sortBy", sortBy);
    params.set("order", order);
    params.set("page", page);
    params.set("limit", "9");

    return params.toString();
  }, [searchParams]);

  useEffect(() => {
    const current = searchParams.get("search") || "";
    if (debouncedSearch.trim() === current) return;

    const params = new URLSearchParams(searchParams.toString());
    if (debouncedSearch.trim()) {
      params.set("search", debouncedSearch.trim());
    } else {
      params.delete("search");
    }
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  }, [debouncedSearch, pathname, router, searchParams]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setIsLoading(true);
      setError("");

      try {
        const data = await apiRequest(`/api/doctors?${query}`);
        if (!active) return;
        setDoctors(data.doctors || []);
        setPagination(data.pagination || { total: 0, page: 1, limit: 9, totalPages: 1 });
      } catch (err) {
        if (!active) return;
        setError(err.message || "Unable to load doctors.");
        setDoctors([]);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [query]);

  const updateParam = (key, value, resetPage = true) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "All specialties") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    if (resetPage) params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  };

  const page = Number(searchParams.get("page") || "1");
  const specialization = searchParams.get("specialization") || "All specialties";
  const sortValue = `${searchParams.get("sortBy") || "createdAt"}:${searchParams.get("order") || "desc"}`;

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />

      <section className="border-b border-slate-200 bg-gradient-to-br from-teal-50 via-white to-cyan-50">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-teal-800">
            <Stethoscope className="size-3.5" aria-hidden="true" />
            Find the right specialist
          </p>
          <h1 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Book care with trusted doctors
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Search by doctor name, filter by specialty, compare consultation fees, and
            book an available appointment slot in minutes.
          </p>

          <div className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm shadow-teal-900/5 lg:grid-cols-[1.4fr_1fr_1fr_auto]">
            <label className="relative block">
              <span className="sr-only">Search by doctor name</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by doctor name..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-3 focus:ring-teal-600/10"
              />
            </label>

            <label className="block">
              <span className="sr-only">Specialization</span>
              <select
                value={specialization}
                onChange={(event) => updateParam("specialization", event.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-3 focus:ring-teal-600/10"
              >
                {SPECIALIZATIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="sr-only">Sort doctors</span>
              <select
                value={sortValue}
                onChange={(event) => {
                  const [sortBy, order] = event.target.value.split(":");
                  const params = new URLSearchParams(searchParams.toString());
                  params.set("sortBy", sortBy);
                  params.set("order", order);
                  params.set("page", "1");
                  router.replace(`${pathname}?${params.toString()}`);
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-3 focus:ring-teal-600/10"
              >
                <option value="createdAt:desc">Newest profiles</option>
                <option value="experience:desc">Most experienced</option>
                <option value="consultationFee:asc">Fee: low to high</option>
                <option value="consultationFee:desc">Fee: high to low</option>
                <option value="name:asc">Name: A to Z</option>
              </select>
            </label>

            <div className="flex items-center rounded-xl border border-dashed border-slate-200 px-4 text-sm text-slate-500">
              <SlidersHorizontal className="mr-2 size-4 text-teal-700" aria-hidden="true" />
              {pagination.total} doctors
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
            <p className="font-medium">Could not load doctors</p>
            <p className="mt-1">{error}</p>
          </div>
        ) : null}

        {isLoading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : null}

        {!isLoading && !error && doctors.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <CalendarSearch className="size-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">No doctors found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              Try a different name, specialty, or sorting option. New doctor profiles will
              appear here when they are available.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-5"
              onClick={() => {
                setSearchInput("");
                router.replace("/doctors");
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : null}

        {!isLoading && !error && doctors.length > 0 ? (
          <>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>

            <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-4 sm:flex-row">
              <p className="text-sm text-slate-600">
                Showing page <span className="font-medium text-slate-900">{pagination.page}</span> of{" "}
                <span className="font-medium text-slate-900">{pagination.totalPages}</span>
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => updateParam("page", String(page - 1), false)}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={page >= pagination.totalPages}
                  onClick={() => updateParam("page", String(page + 1), false)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<AuthLoading label="Loading doctors..." />}>
      <DoctorsContent />
    </Suspense>
  );
}
