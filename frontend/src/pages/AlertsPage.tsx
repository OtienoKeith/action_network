import { Fragment, useMemo, useState } from "react";
import { BellPlus, ChevronDown, ChevronUp, Filter, RadioTower, Send, ShieldCheck } from "lucide-react";
import { TriggerAlertDialog } from "../components/alerts/TriggerAlertDialog";
import { LoadingState } from "../components/shared/LoadingState";
import { SeverityBadge, StatusBadge } from "../components/shared/StatusBadge";
import { useAlerts, useRefreshOperations } from "../hooks/queries";
import { api } from "../services/api";
import { compactNumber, relativeTime } from "../utils";

export function AlertsPage() {
  const alerts = useAlerts();
  const refresh = useRefreshOperations();
  const [expanded, setExpanded] = useState<number | null>(null);
  const [triggerOpen, setTriggerOpen] = useState(false);
  const [hazard, setHazard] = useState("all");
  const [status, setStatus] = useState("all");
  const [busy, setBusy] = useState<number | null>(null);

  const filtered = useMemo(
    () =>
      alerts.data?.filter(
        (alert) =>
          (hazard === "all" || alert.hazard_type === hazard) &&
          (status === "all" || alert.status === status)
      ) || [],
    [alerts.data, hazard, status]
  );

  const send = async (id: number) => {
    setBusy(id);
    try {
      await api.alerts.send(id);
      refresh();
    } finally {
      setBusy(null);
    }
  };

  const resolve = async (id: number) => {
    setBusy(id);
    try {
      await api.alerts.status(id, "resolved");
      refresh();
    } finally {
      setBusy(null);
    }
  };

  if (alerts.isLoading) return <LoadingState label="Loading alerts" />;

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Hazard operations</p>
          <h1 className="mt-1 text-2xl font-bold">Alert command queue</h1>
          <p className="mt-1 text-sm text-stone-600">Review impact, send last-mile messages, and close resolved events.</p>
        </div>
        <button onClick={() => setTriggerOpen(true)} className="button-primary">
          <BellPlus size={16} />
          New alert
        </button>
      </section>

      <section className="data-panel">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
          <span className="flex items-center gap-2 text-xs font-bold text-stone-500">
            <Filter size={14} /> Filter
          </span>
          <select value={hazard} onChange={(event) => setHazard(event.target.value)} className="field-input w-auto min-w-36">
            <option value="all">All hazards</option>
            <option value="flood">Flood</option>
            <option value="drought">Drought</option>
            <option value="storm">Storm</option>
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="field-input w-auto min-w-36">
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="escalated">Escalated</option>
            <option value="resolved">Resolved</option>
          </select>
          <span className="ml-auto text-xs text-stone-500">{filtered.length} alerts</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-stone-50 text-[10px] font-bold uppercase text-stone-500">
                <th className="w-10 px-4 py-3" aria-label="Expand" />
                <th className="px-3 py-3">Alert</th>
                <th className="px-3 py-3">District</th>
                <th className="px-3 py-3">Impact</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Reached</th>
                <th className="px-3 py-3">Triggered</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((alert) => (
                <Fragment key={alert.id}>
                  <tr className="bg-white hover:bg-stone-50">
                    <td className="px-4 py-3">
                      <button
                        className="icon-button h-7 w-7 border-0"
                        onClick={() => setExpanded(expanded === alert.id ? null : alert.id)}
                        aria-label={expanded === alert.id ? "Collapse alert" : "Expand alert"}
                        title={expanded === alert.id ? "Collapse" : "Expand"}
                      >
                        {expanded === alert.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <strong className="text-sm capitalize">{alert.hazard_type}</strong>
                        <SeverityBadge severity={alert.severity} />
                      </div>
                      <span className="text-[11px] text-stone-400">#{String(alert.id).padStart(4, "0")}</span>
                    </td>
                    <td className="px-3 py-3 text-sm font-semibold">{alert.district.name}</td>
                    <td className="px-3 py-3">
                      <strong>{alert.impact_score}</strong>
                      <span className="text-xs text-stone-400"> / 100</span>
                    </td>
                    <td className="px-3 py-3"><StatusBadge status={alert.status} /></td>
                    <td className="px-3 py-3 text-sm">{compactNumber(alert.sent_to_count)}</td>
                    <td className="px-3 py-3 text-xs text-stone-500">{relativeTime(alert.triggered_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => send(alert.id)}
                          disabled={busy === alert.id}
                          className="icon-button"
                          aria-label="Send alert"
                          title="Send alert"
                        >
                          <Send size={16} />
                        </button>
                        {alert.status !== "resolved" && (
                          <button
                            onClick={() => resolve(alert.id)}
                            disabled={busy === alert.id}
                            className="icon-button"
                            aria-label="Resolve alert"
                            title="Mark resolved"
                          >
                            <ShieldCheck size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {expanded === alert.id && (
                    <tr className="bg-[#f8faf7]">
                      <td />
                      <td colSpan={7} className="px-3 py-4">
                        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
                          <div>
                            <p className="eyebrow">Required action</p>
                            <p className="mt-1 text-sm leading-6 text-stone-700">{alert.action_required}</p>
                          </div>
                          <div className="border-l border-line pl-4">
                            <p className="eyebrow">Trigger source</p>
                            <p className="mt-1 flex items-center gap-2 text-sm font-semibold capitalize">
                              <RadioTower size={15} className="text-calm" /> {alert.trigger_source}
                            </p>
                            <p className="mt-2 text-xs text-stone-500">
                              Focal point: {alert.district.focal_point_name}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <TriggerAlertDialog open={triggerOpen} onClose={() => setTriggerOpen(false)} />
    </div>
  );
}
