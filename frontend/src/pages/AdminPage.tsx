import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Database, LockKeyhole, Save, ShieldCheck, UserCog } from "lucide-react";
import { LoadingState } from "../components/shared/LoadingState";
import { api } from "../services/api";
import { relativeTime } from "../utils";

export function AdminPage() {
  const queryClient = useQueryClient();
  const users = useQuery({ queryKey: ["admin-users"], queryFn: api.admin.users });
  const settings = useQuery({ queryKey: ["admin-settings"], queryFn: api.admin.settings });
  const audit = useQuery({ queryKey: ["admin-audit"], queryFn: api.admin.audit });
  const [localSettings, setLocalSettings] = useState<Record<string, string | number | boolean> | null>(null);
  const current = localSettings || settings.data;
  const save = useMutation({
    mutationFn: api.admin.updateSettings,
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-settings"], data);
      setLocalSettings(null);
    }
  });

  if (users.isLoading || settings.isLoading || audit.isLoading) return <LoadingState label="Loading administration" />;

  const update = (key: string, value: string | number | boolean) =>
    setLocalSettings({ ...(current || {}), [key]: value });

  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      <section>
        <p className="eyebrow">Restricted workspace</p>
        <h1 className="mt-1 text-2xl font-bold">System administration</h1>
        <p className="mt-1 text-sm text-stone-600">Network users, operating rules, and audit visibility.</p>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="data-panel">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <UserCog size={18} className="text-forest" />
            <div>
              <h2 className="section-heading">Access roster</h2>
              <p className="text-xs text-stone-500">{users.data?.length} authorized operators</p>
            </div>
          </div>
          <div className="divide-y divide-line">
            {users.data?.map((user) => (
              <div key={user.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-stone-100 text-xs font-bold text-stone-600">
                    {user.username.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{user.username}</p>
                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>
                </div>
                <span className="border border-line bg-stone-50 px-2 py-1 text-[10px] font-bold uppercase text-stone-500">
                  {user.role.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="data-panel">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <ShieldCheck size={18} className="text-forest" />
            <div>
              <h2 className="section-heading">Operating settings</h2>
              <p className="text-xs text-stone-500">Applied across the regional network</p>
            </div>
          </div>
          <div className="space-y-4 p-4">
            {[
              ["simulation_mode", "SMS simulation mode", "Route messages to the sandbox"],
              ["auto_trigger", "Automatic triggers", "Create alerts when thresholds are crossed"]
            ].map(([key, label, detail]) => (
              <label key={key} className="flex items-center justify-between gap-4 border-b border-line pb-4">
                <span>
                  <span className="block text-sm font-bold">{label}</span>
                  <span className="block text-xs text-stone-500">{detail}</span>
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(current?.[key])}
                  onChange={(event) => update(key, event.target.checked)}
                  className="h-5 w-5 accent-forest"
                />
              </label>
            ))}
            <label className="field-label">
              Escalation window (minutes)
              <input
                className="field-input"
                type="number"
                min="5"
                max="1440"
                value={Number(current?.escalation_minutes || 30)}
                onChange={(event) => update("escalation_minutes", Number(event.target.value))}
              />
            </label>
            <label className="field-label">
              Default language
              <select
                className="field-input"
                value={String(current?.default_language || "English")}
                onChange={(event) => update("default_language", event.target.value)}
              >
                <option>English</option>
                <option>Swahili</option>
                <option>Somali</option>
                <option>Amharic</option>
              </select>
            </label>
            <button
              onClick={() => current && save.mutate(current)}
              disabled={save.isPending || !localSettings}
              className="button-primary"
            >
              <Save size={16} /> {save.isPending ? "Saving..." : "Save settings"}
            </button>
          </div>
        </div>
      </section>

      <section className="data-panel">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div className="flex items-center gap-3">
            <Database size={18} className="text-calm" />
            <div>
              <h2 className="section-heading">Audit trail</h2>
              <p className="text-xs text-stone-500">Recent system and operator activity</p>
            </div>
          </div>
          <LockKeyhole size={17} className="text-stone-400" />
        </div>
        <div className="divide-y divide-line">
          {audit.data?.map((item) => (
            <div key={item.id} className="grid gap-1 px-4 py-3 sm:grid-cols-[170px_1fr_auto] sm:items-center sm:gap-4">
              <span className="text-xs font-bold text-stone-600">{item.actor}</span>
              <span>
                <span className="block text-sm font-semibold">{item.action}</span>
                <span className="block text-xs text-stone-500">{item.detail}</span>
              </span>
              <time className="text-[10px] text-stone-400">{relativeTime(item.created_at)}</time>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

