import { useState } from "react";
import { Check, ChevronLeft, Languages, MoreVertical, Phone, Send, ShieldCheck } from "lucide-react";
import { useAlerts, useSimulateSMS } from "../hooks/queries";

export function MobilePage() {
  const alerts = useAlerts();
  const simulate = useSimulateSMS();
  const active = alerts.data?.find((alert) => alert.status !== "resolved");
  const [selected, setSelected] = useState("1");
  const [sent, setSent] = useState(false);

  const reply = async () => {
    if (!active) return;
    await simulate.mutateAsync({
      from: active.district.focal_point_phone,
      text: selected,
      alert_id: active.id
    });
    setSent(true);
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
      <section className="self-center">
        <p className="eyebrow">Community focal point</p>
        <h1 className="mt-1 text-2xl font-bold">Last-mile field view</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-stone-600">
          A low-bandwidth response surface for focal points receiving alerts and confirming action from the field.
        </p>
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            ["1", "Alert today"],
            ["11 min", "Response time"],
            ["English", "Language"]
          ].map(([value, label]) => (
            <div key={label} className="border-l-2 border-forest pl-3">
              <strong className="block text-lg">{value}</strong>
              <span className="text-xs text-stone-500">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden border border-stone-300 bg-white shadow-xl">
        <div className="flex h-14 items-center justify-between bg-[#10231f] px-3 text-white">
          <button className="icon-button border-0 text-white" aria-label="Back" title="Back"><ChevronLeft size={20} /></button>
          <div className="flex flex-1 items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center bg-emerald-100 text-forest"><ShieldCheck size={18} /></span>
            <span>
              <strong className="block text-sm">IGAD Action Network</strong>
              <span className="block text-[10px] text-emerald-200">Verified sender</span>
            </span>
          </div>
          <button className="icon-button border-0 text-white" aria-label="More options" title="More options"><MoreVertical size={19} /></button>
        </div>
        <div className="min-h-[500px] bg-[#edf1ed] p-4">
          <p className="mx-auto mb-4 w-fit bg-white/80 px-2 py-1 text-[10px] font-bold uppercase text-stone-500">Today</p>
          <div className="max-w-[88%] bg-white p-3 shadow-sm">
            <p className="text-sm leading-5">
              <strong>{active?.hazard_type.toUpperCase()} ALERT · {active?.district.name}</strong>
              <br />
              {active?.action_required}. Reply below.
            </p>
            <span className="mt-2 block text-right text-[10px] text-stone-400">10:42</span>
          </div>
          <div className="mt-4 space-y-2">
            {[
              ["1", "Action taken"],
              ["2", "Not taken"],
              ["3", "Need support"]
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => { setSelected(value); setSent(false); }}
                className={`flex w-full items-center justify-between border p-3 text-left ${
                  selected === value ? "border-forest bg-emerald-50" : "border-line bg-white"
                }`}
              >
                <span className="text-sm font-bold">{value} · {label}</span>
                {selected === value && <Check size={17} className="text-forest" />}
              </button>
            ))}
          </div>
          {sent && (
            <div className="ml-auto mt-4 max-w-[84%] bg-[#d9f1df] p-3 text-sm shadow-sm">
              {selected} · {selected === "1" ? "Action taken" : selected === "2" ? "Not taken" : "Need support"}
              <span className="mt-1 flex justify-end text-[10px] text-forest"><Check size={12} /> Delivered</span>
            </div>
          )}
        </div>
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 border-t border-line bg-white p-3">
          <button className="icon-button" aria-label="Call operations desk" title="Call operations desk"><Phone size={17} /></button>
          <button className="button-secondary justify-start text-stone-500"><Languages size={16} /> English</button>
          <button onClick={reply} disabled={simulate.isPending || !active} className="icon-button bg-forest text-white hover:bg-[#103d32]" aria-label="Send reply" title="Send reply">
            <Send size={17} />
          </button>
        </div>
      </section>
    </div>
  );
}

