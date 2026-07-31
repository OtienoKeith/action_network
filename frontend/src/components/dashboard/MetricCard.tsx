import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: "red" | "green" | "amber" | "teal";
}

const tones = {
  red: "bg-red-50 text-emergency",
  green: "bg-emerald-50 text-forest-bright",
  amber: "bg-amber-50 text-warning",
  teal: "bg-cyan-50 text-calm"
};

export function MetricCard({ label, value, detail, icon: Icon, tone }: MetricCardProps) {
  return (
    <article className="border border-line bg-white p-4 shadow-panel">
      <div className="flex items-start justify-between">
        <p className="text-xs font-bold uppercase text-stone-500">{label}</p>
        <span className={`flex h-8 w-8 items-center justify-center ${tones[tone]}`}>
          <Icon size={17} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-2xl font-bold text-ink">{value}</p>
      <p className="mt-1 text-xs text-stone-500">{detail}</p>
    </article>
  );
}

