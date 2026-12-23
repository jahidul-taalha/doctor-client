import { cn } from "@/lib/utils";

export default function StatCard({ label, value, icon: Icon, hint, tone = "teal", className }) {
  const tones = {
    teal: "bg-teal-50 text-teal-700",
    blue: "bg-sky-50 text-sky-700",
    amber: "bg-amber-50 text-amber-700",
    emerald: "bg-emerald-50 text-emerald-700",
    rose: "bg-rose-50 text-rose-700",
    slate: "bg-slate-100 text-slate-700",
  };

  return (
    <div className={cn("rounded-2xl border border-slate-200 bg-white p-5 shadow-sm", className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
          {hint ? <p className="mt-2 text-xs leading-5 text-slate-500">{hint}</p> : null}
        </div>
        {Icon ? (
          <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", tones[tone] || tones.teal)}>
            <Icon className="size-5" aria-hidden="true" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
