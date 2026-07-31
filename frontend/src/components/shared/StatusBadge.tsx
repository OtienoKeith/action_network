import type { Severity } from "../../types";
import { severityStyles } from "../../utils";

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 text-[11px] font-bold uppercase ${severityStyles[severity]}`}
    >
      {severity}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles =
    status === "active"
      ? "bg-cyan-50 text-cyan-800 border-cyan-200"
      : status === "escalated"
        ? "bg-red-50 text-red-800 border-red-200"
        : "bg-stone-100 text-stone-600 border-stone-200";
  return (
    <span className={`inline-flex items-center border px-2 py-0.5 text-[11px] font-bold uppercase ${styles}`}>
      {status}
    </span>
  );
}

