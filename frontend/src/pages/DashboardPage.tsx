import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock3,
  MessageSquareReply,
  RadioTower,
  Send,
  UsersRound
} from "lucide-react";
import { Link } from "react-router-dom";
import { TriggerAlertDialog } from "../components/alerts/TriggerAlertDialog";
import { ActionMap } from "../components/dashboard/ActionMap";
import { MetricCard } from "../components/dashboard/MetricCard";
import { ResponseChart } from "../components/dashboard/ResponseChart";
import { SMSSimulator } from "../components/feedback/SMSSimulator";
import { LoadingState } from "../components/shared/LoadingState";
import { SeverityBadge, StatusBadge } from "../components/shared/StatusBadge";
import {
  useActivity,
  useDashboardAlerts,
  useDashboardStats,
  useFeedbackStats,
  useGeoData
} from "../hooks/queries";
import { compactNumber, relativeTime } from "../utils";

export function DashboardPage() {
  const [triggerOpen, setTriggerOpen] = useState(false);
  const [smsOpen, setSmsOpen] = useState(false);
  const stats = useDashboardStats();
  const alerts = useDashboardAlerts();
  const activity = useActivity();
  const geo = useGeoData();
  const feedback = useFeedbackStats();

  if (stats.isLoading || alerts.isLoading || geo.isLoading || feedback.isLoading) {
    return <LoadingState />;
  }

  if (stats.error || alerts.error || geo.error || feedback.error) {
    return (
      <div className="border border-red-200 bg-red-50 p-5 text-sm text-red-800">
        The operations API is unavailable. Start the backend service and refresh this page.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1560px] space-y-5">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Regional situation room</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Early warning, verified action</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-stone-600">
            Hazard signals, last-mile delivery, and community action status across the connected district network.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setSmsOpen(true)} className="button-secondary">
            <MessageSquareReply size={16} />
            Simulate reply
          </button>
          <button onClick={() => setTriggerOpen(true)} className="button-primary">
            <RadioTower size={16} />
            Run forecast
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard
          label="Active alerts"
          value={String(stats.data?.active_alerts || 0)}
          detail="2 severe · 2 high"
          icon={BellRing}
          tone="red"
        />
        <MetricCard
          label="People reached"
          value={compactNumber(stats.data?.communities_reached || 0)}
          detail="Across 7 connected districts"
          icon={UsersRound}
          tone="teal"
        />
        <MetricCard
          label="Action confirmed"
          value={`${stats.data?.action_confirmed || 0}%`}
          detail="+6.4 points this cycle"
          icon={CheckCircle2}
          tone="green"
        />
        <MetricCard
          label="Median response"
          value={`${stats.data?.median_response_minutes || 0} min`}
          detail="Target under 20 minutes"
          icon={Clock3}
          tone="amber"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="data-panel">
          <div className="flex flex-col justify-between gap-3 border-b border-line px-4 py-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="section-heading">Regional action map</h2>
              <p className="mt-0.5 text-xs text-stone-500">Latest impact score and verified action by district</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Updated seconds ago
            </div>
          </div>
          {geo.data && <ActionMap data={geo.data} />}
        </div>
        {feedback.data && <ResponseChart stats={feedback.data} />}
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
        <div className="data-panel">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <h2 className="section-heading">Priority alerts</h2>
              <p className="mt-0.5 text-xs text-stone-500">Sorted by operational urgency</p>
            </div>
            <Link to="/alerts" className="flex items-center gap-1 text-xs font-bold text-forest hover:underline">
              All alerts <ArrowRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-line">
            {alerts.data?.slice(0, 5).map((alert) => (
              <article key={alert.id} className="grid gap-3 px-4 py-3 hover:bg-stone-50 sm:grid-cols-[1fr_auto] sm:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-sm">{alert.district.name}</strong>
                    <SeverityBadge severity={alert.severity} />
                    <StatusBadge status={alert.status} />
                  </div>
                  <p className="mt-1 truncate text-sm text-stone-600">
                    {alert.hazard_type.toUpperCase()} · {alert.action_required}
                  </p>
                  <p className="mt-1 text-[11px] text-stone-400">
                    {relativeTime(alert.triggered_at)} · {compactNumber(alert.sent_to_count)} reached
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:block sm:text-right">
                  <strong className="text-lg">{alert.impact_score}</strong>
                  <p className="text-[10px] font-bold uppercase text-stone-400">impact</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="data-panel">
          <div className="border-b border-line px-4 py-3">
            <h2 className="section-heading">Live activity</h2>
            <p className="mt-0.5 text-xs text-stone-500">Alerts and community responses</p>
          </div>
          <div className="divide-y divide-line">
            {activity.data?.slice(0, 6).map((item) => (
              <div key={item.id} className="flex gap-3 px-4 py-3">
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center ${
                    item.type === "alert" ? "bg-red-50 text-emergency" : "bg-emerald-50 text-forest"
                  }`}
                >
                  {item.type === "alert" ? <AlertTriangle size={14} /> : <Send size={14} />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">{item.title}</p>
                  <p className="mt-0.5 text-xs text-stone-500">{item.detail}</p>
                  <p className="mt-1 text-[10px] text-stone-400">{relativeTime(item.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <TriggerAlertDialog open={triggerOpen} onClose={() => setTriggerOpen(false)} />
      <SMSSimulator open={smsOpen} onClose={() => setSmsOpen(false)} />
    </div>
  );
}

