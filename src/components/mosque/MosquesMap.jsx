import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { Circle, CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import MosqueCategoryBadge from "@/components/mosque/MosqueCategoryBadge";
import { MOSQUE_CATEGORIES, getMosqueCategory } from "@/lib/mosqueCategory";
import { HARAM_CENTER, formatDistance, hasCoordinates } from "@/lib/geo";

const ACCENT_COLOR = "#c99a2e";

function FlyTo({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) map.flyTo(position, 13);
  }, [position ? position[0] : null, position ? position[1] : null, map]);

  return null;
}

export default function MosquesMap({ mosques = [], userLocation = null, radiusKm = null }) {
  const mapped = mosques.filter(hasCoordinates);

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
      <div>
        <h3 className="font-heading text-xl font-bold text-foreground">خريطة المساجد القريبة</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {radiusKm
            ? `العلامات ملوّنة حسب التصنيف، والدائرة توضّح نطاق ${radiusKm} كم.`
            : "العلامات ملوّنة حسب التصنيف."}
        </p>
      </div>

      <div className="relative mt-4 overflow-hidden rounded-2xl border border-border">
        <MapContainer
          center={userLocation || HARAM_CENTER}
          zoom={12}
          scrollWheelZoom={false}
          className="h-[320px] w-full sm:h-[420px]"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FlyTo position={userLocation} />

          {userLocation && radiusKm && (
            <Circle
              center={userLocation}
              radius={radiusKm * 1000}
              pathOptions={{
                color: "#0e4937",
                weight: 1.5,
                dashArray: "6 6",
                fillColor: "#0e4937",
                fillOpacity: 0.06,
              }}
            />
          )}

          {mapped.map((mosque) => {
            const category = getMosqueCategory(mosque);
            return (
              <CircleMarker
                key={mosque.id}
                center={[mosque.latitude, mosque.longitude]}
                radius={9}
                pathOptions={{
                  color: "#0e4937",
                  weight: 2,
                  fillColor: category.markerColor,
                  fillOpacity: 1,
                }}
              >
                <Popup>
                  <div dir="rtl" className="space-y-2 text-right">
                    <p className="font-heading text-base font-bold text-foreground">
                      {mosque.name_ar}
                    </p>
                    <MosqueCategoryBadge mosque={mosque} />
                    {typeof mosque.distance === "number" && (
                      <p className="text-xs text-muted-foreground">
                        يبعد {formatDistance(mosque.distance)} عن موقعك
                      </p>
                    )}
                    <Link
                      to={`/mosque/${mosque.id}`}
                      className="inline-block text-xs font-medium text-primary underline"
                    >
                      عرض التفاصيل
                    </Link>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

          {userLocation && (
            <CircleMarker
              center={userLocation}
              radius={8}
              pathOptions={{
                color: "#fcfbf8",
                weight: 3,
                fillColor: ACCENT_COLOR,
                fillOpacity: 1,
              }}
            >
              <Popup>موقعك الحالي</Popup>
            </CircleMarker>
          )}
        </MapContainer>

        <div className="pointer-events-none absolute bottom-3 start-3 z-[800] rounded-xl border border-border bg-card/95 p-3 text-xs shadow-sm">
          <p className="mb-2 font-medium text-foreground">مفتاح الخريطة</p>
          <ul className="space-y-1.5 text-muted-foreground">
            {MOSQUE_CATEGORIES.map((category) => (
              <li key={category.key} className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full border border-primary/40"
                  style={{ backgroundColor: category.markerColor }}
                />
                {category.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}