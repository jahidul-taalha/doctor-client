import { cn } from "@/lib/utils";

export default function StatCard({ label, value, icon: Icon, hint, tone = "teal", className }) {
  const tones = {
    teal: { card: "border-teal-100 bg-gradient-to-br from-teal-50/80 to-white", icon: "bg-teal-100 text-teal-700" },
    blue: { card: "border-sky-100 bg-gradient-to-br from-sky-50/80 to-white", icon: "bg-sky-100 text-sky-700" },
    amber: { card: "border-amber-100 bg-gradient-to-br from-amber-50/80 to-white", icon: "bg-amber-100 text-amber-700" },
    emerald: { card: "border-emerald-100 bg-gradient-to-br from-emerald-50/80 to-white", icon: "bg-emerald-100 text-emerald-700" },
    rose: { card: "border-rose-100 bg-gradient-to-br from-rose-50/80 to-white", icon: "bg-rose-100 text-rose-700" },
    slate: { card: "border-slate-200 bg-gradient-to-br from-slate-50 to-white", icon: "bg-slate-100 text-slate-700" },
  };
  const t = tones[tone] || tones.teal;

  return (
    <div className={cn("rounded-2xl border p-5 shadow-sm transition-shadow hover:shadow-md", t.card, className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
          {hint ? <p className="mt-2 text-xs leading-5 text-slate-500">{hint}</p> : null}
        </div>
        {Icon ? (
          <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", t.icon)}>
            <Icon className="size-5" aria-hidden="true" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
