import { useEffect, useState } from "react";
import { CheckCircle2, MessageSquareReply, X } from "lucide-react";
import { useAlerts, useSimulateSMS } from "../../hooks/queries";

export function SMSSimulator({ open, onClose }: { open: boolean; onClose: () => void }) {
  const alerts = useAlerts();
  const simulate = useSimulateSMS();
  const [alertId, setAlertId] = useState<number>(1);
  const [reply, setReply] = useState("1");

  useEffect(() => {
    if (alerts.data?.[0]) setAlertId(alerts.data[0].id);
  }, [alerts.data]);

  if (!open) return null;
  const active = alerts.data?.find((alert) => alert.id === alertId);

  const send = async () => {
    await simulate.mutateAsync({
      from: active?.district.focal_point_phone || "+254711000101",
      text: reply,
      alert_id: alertId
    });
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-label="SMS reply simulator">
      <div className="w-full max-w-md bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <MessageSquareReply size={20} className="text-forest" />
            <div>
              <h2 className="font-bold">Simulate focal-point reply</h2>
              <p className="text-xs text-stone-500">Africa's Talking sandbox mode</p>
            </div>
          </div>
          <button onClick={onClose} className="icon-button" aria-label="Close dialog" title="Close">
            <X size={18} />
          </button>
        </div>
        <div className="space-y-4 p-5">
          <label className="field-label">
            Active alert
            <select className="field-input" value={alertId} onChange={(event) => setAlertId(Number(event.target.value))}>
              {alerts.data?.filter((alert) => alert.status !== "resolved").map((alert) => (
                <option value={alert.id} key={alert.id}>
                  #{alert.id} · {alert.district.name} · {alert.hazard_type}
                </option>
              ))}
            </select>
          </label>
          <div className="bg-stone-100 p-3 text-sm leading-6 text-stone-700">
            <strong>{active?.hazard_type.toUpperCase()} ALERT:</strong> {active?.action_required}. Reply 1, 2 or 3.
          </div>
          <fieldset>
            <legend className="field-label mb-2">Response</legend>
            <div className="grid gap-2">
              {[
                ["1", "Action taken", "We completed the requested action."],
                ["2", "Not taken", "We have not been able to act."],
                ["3", "Need support", "We need district assistance."]
              ].map(([value, label, detail]) => (
                <label key={value} className={`flex cursor-pointer gap-3 border p-3 ${reply === value ? "border-forest bg-emerald-50" : "border-line"}`}>
                  <input type="radio" value={value} checked={reply === value} onChange={() => setReply(value)} className="mt-1 accent-forest" />
                  <span>
                    <span className="block text-sm font-semibold">{value} · {label}</span>
                    <span className="block text-xs text-stone-500">{detail}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {simulate.isSuccess && (
            <p className="flex items-center gap-2 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
              <CheckCircle2 size={17} />
              {simulate.data.confirmation}
            </p>
          )}
          {simulate.error && <p className="text-sm text-emergency">{simulate.error.message}</p>}
        </div>
        <div className="flex justify-end gap-2 border-t border-line bg-stone-50 px-5 py-4">
          <button onClick={onClose} className="button-secondary">Close</button>
          <button onClick={send} disabled={simulate.isPending} className="button-primary">
            {simulate.isPending ? "Sending..." : "Send reply"}
          </button>
        </div>
      </div>
    </div>
  );
}

