import {
  BellRing,
  Building2,
  Gauge,
  MessageSquareText,
  Settings2,
  Smartphone,
  Waves
} from "lucide-react";
import { NavLink } from "react-router-dom";

const navigation = [
  { to: "/", label: "Overview", icon: Gauge },
  { to: "/alerts", label: "Alerts", icon: BellRing },
  { to: "/feedback", label: "Feedback", icon: MessageSquareText },
  { to: "/districts", label: "Districts", icon: Building2 },
  { to: "/mobile", label: "Field view", icon: Smartphone },
  { to: "/admin", label: "Admin", icon: Settings2 }
];

export function Sidebar() {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-[#10231f] px-3 py-5 text-white lg:flex">
        <div className="flex items-center gap-3 px-3">
          <span className="flex h-10 w-10 items-center justify-center bg-white text-forest">
            <Waves size={22} strokeWidth={2.2} />
          </span>
          <div>
            <p className="text-sm font-bold">ACTION NETWORK</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase text-emerald-200">IGAD Regional Hub</p>
          </div>
        </div>
        <nav className="mt-9 space-y-1" aria-label="Primary navigation">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex h-11 items-center gap-3 border-l-2 px-3 text-sm font-medium transition ${
                  isActive
                    ? "border-emerald-300 bg-white/10 text-white"
                    : "border-transparent text-emerald-50/70 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto border-t border-white/10 px-3 pt-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-emerald-50/65">Regional network</span>
            <span className="flex items-center gap-1.5 font-semibold text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Stable
            </span>
          </div>
          <p className="mt-2 text-[11px] text-emerald-50/45">7 districts connected</p>
        </div>
      </aside>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-6 border-t border-line bg-white lg:hidden"
        aria-label="Mobile navigation"
      >
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex min-w-0 flex-col items-center justify-center gap-1 text-[9px] font-semibold ${
                isActive ? "text-forest" : "text-stone-500"
              }`
            }
          >
            <Icon size={18} />
            <span className="max-w-full truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}

