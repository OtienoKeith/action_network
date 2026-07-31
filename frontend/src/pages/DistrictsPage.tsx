import { useState } from "react";
import { MapPin, Phone, Search, UsersRound } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { LoadingState } from "../components/shared/LoadingState";
import { useDistricts } from "../hooks/queries";
import { api } from "../services/api";
import { compactNumber } from "../utils";

export function DistrictsPage() {
  const districts = useDistricts();
  const [selected, setSelected] = useState(1);
  const [search, setSearch] = useState("");
  const detail = useQuery({
    queryKey: ["district", selected],
    queryFn: () => api.districts.detail(selected),
    enabled: Boolean(selected)
  });

  if (districts.isLoading) return <LoadingState label="Loading district network" />;

  const visible = districts.data?.filter((district) =>
    `${district.name} ${district.country} ${district.region}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <section>
        <p className="eyebrow">Connected network</p>
        <h1 className="mt-1 text-2xl font-bold">District operations</h1>
        <p className="mt-1 text-sm text-stone-600">Exposure, focal points, and verification performance by district.</p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="data-panel">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <Search size={16} className="text-stone-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search district or country"
              className="w-full border-0 bg-transparent text-sm outline-none"
              aria-label="Search districts"
            />
            <span className="text-xs text-stone-400">{visible?.length || 0} districts</span>
          </div>
          <div className="grid gap-px bg-line sm:grid-cols-2">
            {visible?.map((district) => (
              <button
                key={district.id}
                onClick={() => setSelected(district.id)}
                className={`min-h-40 bg-white p-4 text-left transition hover:bg-stone-50 ${
                  selected === district.id ? "ring-2 ring-inset ring-forest" : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-9 w-9 items-center justify-center bg-emerald-50 text-forest">
                    <MapPin size={18} />
                  </span>
                  <span className="text-[10px] font-bold uppercase text-stone-400">{district.country}</span>
                </div>
                <h2 className="mt-4 text-base font-bold">{district.name}</h2>
                <p className="text-xs text-stone-500">{district.region}</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-stone-500">
                    <UsersRound size={13} /> {compactNumber(district.population)}
                  </span>
                  <span className="capitalize text-stone-500">{district.livelihood_zone}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <aside className="data-panel h-fit">
          {detail.isLoading ? (
            <LoadingState label="Loading district" />
          ) : detail.data ? (
            <>
              <div className="border-b border-line bg-[#10231f] p-5 text-white">
                <p className="text-[10px] font-bold uppercase text-emerald-200">{detail.data.country}</p>
                <h2 className="mt-1 text-xl font-bold">{detail.data.name}</h2>
                <p className="mt-1 text-xs text-emerald-50/65">{detail.data.region}</p>
              </div>
              <div className="grid grid-cols-3 border-b border-line">
                {[
                  ["Alerts", detail.data.stats.alerts],
                  ["Responses", detail.data.stats.responses],
                  ["Confirmed", `${detail.data.stats.confirmation_rate}%`]
                ].map(([label, value]) => (
                  <div key={String(label)} className="border-r border-line p-3 text-center last:border-r-0">
                    <strong className="block text-lg">{value}</strong>
                    <span className="text-[10px] font-bold uppercase text-stone-400">{label}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-4 p-5">
                <div>
                  <p className="eyebrow">Population exposed</p>
                  <p className="mt-1 text-sm font-bold">{detail.data.population.toLocaleString()}</p>
                </div>
                <div>
                  <p className="eyebrow">Livelihood zone</p>
                  <p className="mt-1 text-sm font-bold capitalize">{detail.data.livelihood_zone}</p>
                </div>
                <div className="border-t border-line pt-4">
                  <p className="eyebrow">Primary focal point</p>
                  <p className="mt-1 text-sm font-bold">{detail.data.focal_point_name}</p>
                  <a href={`tel:${detail.data.focal_point_phone}`} className="mt-2 flex items-center gap-2 text-sm text-forest hover:underline">
                    <Phone size={14} /> {detail.data.focal_point_phone}
                  </a>
                </div>
              </div>
            </>
          ) : null}
        </aside>
      </section>
    </div>
  );
}

