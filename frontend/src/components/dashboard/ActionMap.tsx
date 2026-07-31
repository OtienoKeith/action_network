import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import type { GeoData } from "../../types";
import { compactNumber, severityColors } from "../../utils";
import "leaflet/dist/leaflet.css";

export function ActionMap({ data }: { data: GeoData }) {
  return (
    <div className="relative h-[420px] overflow-hidden border border-line bg-[#dfe8df]">
      <MapContainer
        center={[3.2, 38.2]}
        zoom={5}
        scrollWheelZoom={false}
        className="h-full w-full"
        attributionControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {data.features.map((feature) => {
          const [longitude, latitude] = feature.geometry.coordinates;
          const item = feature.properties;
          return (
            <CircleMarker
              key={item.id}
              center={[latitude, longitude]}
              radius={9 + item.impact_score / 13}
              pathOptions={{
                color: "#ffffff",
                weight: 2,
                fillColor: severityColors[item.severity],
                fillOpacity: 0.88
              }}
            >
              <Popup>
                <div className="min-w-40">
                  <p className="font-bold">{item.name}</p>
                  <p className="text-xs text-stone-500">{item.country}</p>
                  <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="text-stone-500">Impact</dt>
                      <dd className="font-bold">{item.impact_score}</dd>
                    </div>
                    <div>
                      <dt className="text-stone-500">Confirmed</dt>
                      <dd className="font-bold">{item.confirmation_rate}%</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-stone-500">Population</dt>
                      <dd className="font-bold">{compactNumber(item.population)}</dd>
                    </div>
                  </dl>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
      <div className="absolute bottom-6 left-3 z-[500] border border-line bg-white/95 px-3 py-2 shadow-panel">
        <p className="mb-1.5 text-[10px] font-bold uppercase text-stone-500">Impact level</p>
        <div className="flex gap-3 text-[10px] font-semibold">
          {(["low", "medium", "high", "severe"] as const).map((severity) => (
            <span key={severity} className="flex items-center gap-1 capitalize">
              <i className="h-2 w-2 rounded-full" style={{ backgroundColor: severityColors[severity] }} />
              {severity}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

