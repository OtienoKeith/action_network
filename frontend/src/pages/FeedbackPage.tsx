import { useState } from "react";
import { BrainCircuit, CheckCircle2, CircleHelp, MessageSquareReply, MessagesSquare, XCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SMSSimulator } from "../components/feedback/SMSSimulator";
import { LoadingState } from "../components/shared/LoadingState";
import { useFeedback, useFeedbackStats } from "../hooks/queries";
import { relativeTime, responseLabel } from "../utils";

export function FeedbackPage() {
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const feedback = useFeedback();
  const stats = useFeedbackStats();

  if (feedback.isLoading || stats.isLoading) return <LoadingState label="Loading community responses" />;

  const chartData = [
    { name: "Action taken", value: stats.data?.action_taken || 0, fill: "#1d6b55" },
    { name: "Need support", value: stats.data?.need_support || 0, fill: "#d99122" },
    { name: "Not taken", value: stats.data?.not_taken || 0, fill: "#c93f3b" }
  ];
  const metrics: Array<{
    label: string;
    value: number;
    detail: string;
    icon: LucideIcon;
    color: string;
  }> = [
    { label: "Responses", value: stats.data?.total_responses || 0, detail: "All active alerts", icon: MessagesSquare, color: "text-calm" },
    { label: "Action taken", value: stats.data?.action_taken || 0, detail: `${stats.data?.confirmation_rate}% confirmed`, icon: CheckCircle2, color: "text-forest" },
    { label: "Need support", value: stats.data?.need_support || 0, detail: "Escalated to districts", icon: CircleHelp, color: "text-warning" },
    { label: "Not taken", value: stats.data?.not_taken || 0, detail: "Follow-up required", icon: XCircle, color: "text-emergency" }
  ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Two-way verification</p>
          <h1 className="mt-1 text-2xl font-bold">Community response desk</h1>
          <p className="mt-1 text-sm text-stone-600">Verified action, constraints, and support requests from focal points.</p>
        </div>
        <button onClick={() => setSimulatorOpen(true)} className="button-primary">
          <MessageSquareReply size={16} />
          Simulate SMS
        </button>
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map(({ label, value, detail, icon: Icon, color }) => (
          <article key={label} className="data-panel p-4">
            <div className="flex items-center justify-between">
              <p className="eyebrow">{label}</p>
              <Icon size={17} className={color} />
            </div>
            <p className="mt-4 text-2xl font-bold">{value}</p>
            <p className="mt-1 text-xs text-stone-500">{detail}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <div className="data-panel">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <h2 className="section-heading">Live response feed</h2>
              <p className="mt-0.5 text-xs text-stone-500">Newest verified replies first</p>
            </div>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-forest">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> Live
            </span>
          </div>
          <div className="max-h-[560px] divide-y divide-line overflow-y-auto">
            {feedback.data?.map((item) => (
              <article key={item.id} className="flex gap-3 px-4 py-3 hover:bg-stone-50">
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center ${
                    item.response_type === "action_taken"
                      ? "bg-emerald-50 text-forest"
                      : item.response_type === "need_support"
                        ? "bg-amber-50 text-warning"
                        : "bg-red-50 text-emergency"
                  }`}
                >
                  {item.response_type === "action_taken" ? <CheckCircle2 size={16} /> : <MessagesSquare size={16} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold">{item.district.name}</p>
                    <time className="text-[10px] text-stone-400">{relativeTime(item.received_at)}</time>
                  </div>
                  <p className="mt-1 text-sm text-stone-700">{item.message}</p>
                  <p className="mt-1 text-[11px] font-semibold uppercase text-stone-400">
                    {responseLabel[item.response_type]} · {item.phone_number.slice(0, -4)}••••
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="data-panel p-4">
            <h2 className="section-heading">Response distribution</h2>
            <p className="mt-0.5 text-xs text-stone-500">Current verification cycle</p>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 20 }}>
                  <CartesianGrid stroke="#e7ebe8" horizontal={false} />
                  <XAxis type="number" tickLine={false} axisLine={false} fontSize={11} />
                  <YAxis dataKey="name" type="category" width={90} tickLine={false} axisLine={false} fontSize={11} />
                  <Tooltip cursor={{ fill: "#f4f6f3" }} />
                  <Bar dataKey="value" radius={0} barSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-white text-forest">
                <BrainCircuit size={19} />
              </span>
              <div>
                <p className="text-sm font-bold text-emerald-950">Learning cycle updated</p>
                <p className="mt-1 text-xs leading-5 text-emerald-900/75">
                  Community outcomes improved validation accuracy by {stats.data?.model_improvement}% this week.
                </p>
                <div className="mt-3 h-1.5 bg-white">
                  <div className="h-full w-[72%] bg-forest-bright" />
                </div>
                <p className="mt-1 text-[10px] font-semibold text-emerald-900/60">181 of 250 replies in next training batch</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <SMSSimulator open={simulatorOpen} onClose={() => setSimulatorOpen(false)} />
    </div>
  );
}
