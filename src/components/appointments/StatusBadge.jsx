const STYLES = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  paid: "border-sky-200 bg-sky-50 text-sky-800",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  completed: "border-teal-200 bg-teal-50 text-teal-800",
  cancelled: "border-rose-200 bg-rose-50 text-rose-700",
};

export default function StatusBadge({ status }) {
  const key = (status || "").toLowerCase();
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
        STYLES[key] || "border-slate-200 bg-slate-50 text-slate-700"
      }`}
    >
      {key || "unknown"}
    </span>
  );
}
