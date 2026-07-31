import { Bell, ChevronDown, RadioTower } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useRealtime } from "../../hooks/useRealtime";

const titles: Record<string, string> = {
  "/": "Regional overview",
  "/alerts": "Alert operations",
  "/feedback": "Community verification",
  "/districts": "District network",
  "/mobile": "Field focal point",
  "/admin": "System administration"
};

export function Header() {
  const location = useLocation();
  const connected = useRealtime();
  const signOut = () => {
    localStorage.removeItem("action-network-token");
    window.location.reload();
  };
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-ink sm:text-base">{titles[location.pathname] || "Action Network"}</p>
        <p className="hidden text-xs text-stone-500 sm:block">29 July 2026 · Regional Operations Desk</p>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <span
          className={`hidden items-center gap-2 text-xs font-semibold sm:flex ${connected ? "text-forest-bright" : "text-stone-500"}`}
        >
          <RadioTower size={14} />
          {connected ? "Live" : "Reconnecting"}
        </span>
        <button
          className="relative flex h-9 w-9 items-center justify-center border border-line text-stone-600 hover:bg-stone-50"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={17} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emergency" />
        </button>
        <button onClick={signOut} className="flex h-9 items-center gap-2 border-l border-line pl-3 text-left" aria-label="Sign out" title="Sign out">
          <span className="flex h-8 w-8 items-center justify-center bg-forest text-xs font-bold text-white">AO</span>
          <span className="hidden sm:block">
            <span className="block text-xs font-semibold text-ink">Amina Omar</span>
            <span className="block text-[10px] text-stone-500">Regional officer</span>
          </span>
          <ChevronDown size={14} className="hidden text-stone-400 sm:block" />
        </button>
      </div>
    </header>
  );
}
