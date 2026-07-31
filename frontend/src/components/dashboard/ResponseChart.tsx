import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import type { FeedbackStats } from "../../types";

export function ResponseChart({ stats }: { stats: FeedbackStats }) {
  const data = [
    { name: "Action taken", value: stats.action_taken, color: "#1d6b55" },
    { name: "Needs support", value: stats.need_support, color: "#d99122" },
    { name: "Not taken", value: stats.not_taken, color: "#c93f3b" }
  ];
  return (
    <div className="border border-line bg-white p-4 shadow-panel">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold">Verification status</h2>
          <p className="mt-0.5 text-xs text-stone-500">Community replies across active alerts</p>
        </div>
        <span className="text-xs font-semibold text-forest-bright">{stats.response_rate}% response</span>
      </div>
      <div className="relative mt-3 h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={52} outerRadius={70} paddingAngle={2} stroke="none">
              {data.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <strong className="text-2xl">{stats.confirmation_rate}%</strong>
          <span className="text-[10px] font-bold uppercase text-stone-500">confirmed</span>
        </div>
      </div>
      <div className="space-y-2 border-t border-line pt-3">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-stone-600">
              <i className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
              {item.name}
            </span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

