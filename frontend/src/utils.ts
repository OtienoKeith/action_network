import type { ResponseType, Severity } from "./types";

export const severityStyles: Record<Severity, string> = {
  low: "bg-emerald-50 text-emerald-800 border-emerald-200",
  medium: "bg-amber-50 text-amber-800 border-amber-200",
  high: "bg-orange-50 text-orange-800 border-orange-200",
  severe: "bg-red-50 text-red-800 border-red-200"
};

export const severityColors: Record<Severity, string> = {
  low: "#2f855a",
  medium: "#d99122",
  high: "#e56c2f",
  severe: "#c93f3b"
};

export const responseLabel: Record<ResponseType, string> = {
  action_taken: "Action taken",
  not_taken: "Not taken",
  need_support: "Needs support"
};

export function compactNumber(value: number): string {
  return new Intl.NumberFormat("en", {
    notation: value > 9999 ? "compact" : "standard",
    maximumFractionDigits: 1
  }).format(value);
}

export function relativeTime(value: string): string {
  const timestamp = new Date(value).getTime();
  const minutes = Math.max(0, Math.round((Date.now() - timestamp) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

