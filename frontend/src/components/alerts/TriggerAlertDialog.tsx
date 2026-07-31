import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useDistricts, useTriggerAlert } from "../../hooks/queries";

export function TriggerAlertDialog({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) {
  const districts = useDistricts();
  const trigger = useTriggerAlert();
  const [form, setForm] = useState({
    district_id: 1,
    hazard_type: "flood",
    hazard_magnitude: 7.8,
    rate_of_change: 2.3,
    prior_food_security: 3,
    action_required: "Move exposed households and livestock to identified high ground",
    trigger_source: "simulation"
  });

  if (!open) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    await trigger.mutateAsync(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-label="Trigger an alert">
      <form onSubmit={submit} className="max-h-[90vh] w-full max-w-xl overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center bg-red-50 text-emergency">
              <AlertTriangle size={19} />
            </span>
            <div>
              <h2 className="font-bold">Run forecast simulation</h2>
              <p className="text-xs text-stone-500">Calculate impact and create an operational alert</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="icon-button" aria-label="Close dialog" title="Close">
            <X size={18} />
          </button>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <label className="field-label">
            District
            <select
              className="field-input"
              value={form.district_id}
              onChange={(event) => setForm({ ...form, district_id: Number(event.target.value) })}
            >
              {districts.data?.map((district) => (
                <option value={district.id} key={district.id}>
                  {district.name}, {district.country}
                </option>
              ))}
            </select>
          </label>
          <label className="field-label">
            Hazard
            <select
              className="field-input"
              value={form.hazard_type}
              onChange={(event) => setForm({ ...form, hazard_type: event.target.value })}
            >
              <option value="flood">Flood</option>
              <option value="drought">Drought</option>
              <option value="storm">Storm</option>
            </select>
          </label>
          <label className="field-label">
            Magnitude · {form.hazard_magnitude}
            <input
              type="range"
              min="0"
              max="10"
              step="0.1"
              value={form.hazard_magnitude}
              onChange={(event) => setForm({ ...form, hazard_magnitude: Number(event.target.value) })}
              className="mt-3 accent-forest"
            />
          </label>
          <label className="field-label">
            Rate of change · {form.rate_of_change}
            <input
              type="range"
              min="-10"
              max="10"
              step="0.1"
              value={form.rate_of_change}
              onChange={(event) => setForm({ ...form, rate_of_change: Number(event.target.value) })}
              className="mt-3 accent-forest"
            />
          </label>
          <label className="field-label">
            IPC phase
            <select
              className="field-input"
              value={form.prior_food_security}
              onChange={(event) => setForm({ ...form, prior_food_security: Number(event.target.value) })}
            >
              {[1, 2, 3, 4, 5].map((phase) => (
                <option value={phase} key={phase}>Phase {phase}</option>
              ))}
            </select>
          </label>
          <label className="field-label sm:col-span-2">
            Required action
            <textarea
              className="field-input min-h-24 resize-y"
              value={form.action_required}
              onChange={(event) => setForm({ ...form, action_required: event.target.value })}
            />
          </label>
          {trigger.error && (
            <p className="sm:col-span-2 text-sm text-emergency">{trigger.error.message}</p>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-line bg-stone-50 px-5 py-4">
          <button type="button" onClick={onClose} className="button-secondary">Cancel</button>
          <button type="submit" disabled={trigger.isPending} className="button-primary">
            {trigger.isPending ? "Calculating..." : "Create alert"}
          </button>
        </div>
      </form>
    </div>
  );
}

