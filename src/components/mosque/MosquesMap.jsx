import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import MosqueCategoryBadge from "@/components/mosque/MosqueCategoryBadge";
import { MOSQUE_CATEGORIES, getMosqueCategory } from "@/lib/mosqueCategory";

const MAKKAH_CENTER = [21.4225, 39.8262];
const ACCENT_COLOR = "#c99a2e";

function FlyTo({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) map.flyTo(position, 14);
  }, [position ? position[0] : null, position ? position[1] : null, map]);

  return null;
}

export default function MosquesMap({ mosques = [] }) {
  const { toast } = useToast();
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);

  const mapped = mosques.filter(
    (mosque) => typeof mosque.latitude === "number" && typeof mosque.longitude === "number"
  );

  const shareLocation = () => {
    if (!navigator.geolocation) {
      toast({ title: "تحديد الموقع غير مدعوم", description: "متصفح جهازك لا يدعم تحديد الموقع." });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setUserLocation([lat, lng]);
        setLocating(false);

        const url = `https://www.google.com/maps?q=${lat},${lng}`;

        if (typeof navigator.share === "function") {
          try {
            await navigator.share({
              title: "موقعي الحالي",
              text: "موقعي الحالي على خريطة المساجد",
              url,
            });
            return;
          } catch (error) {
            if (error && error.name === "AbortError") return;
          }
        }

        try {
          await navigator.clipboard.writeText(url);
          toast({ title: "تم نسخ رابط موقعك", description: "الصقه في أي تطبيق لمشاركته." });
        } catch (error) {
          toast({ title: "رابط موقعك", description: url });
        }
      },
      () => {
        setLocating(false);
        toast({
          title: "لم نتمكن من تحديد موقعك",
          description: "تأكد من السماح للمتصفح بالوصول إلى الموقع ثم حاول مرة أخرى.",
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">خريطة المساجد</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            مواقع المساجد ملوّنة حسب التصنيف الناتج عن السعة الاستيعابية.
          </p>
        </div>
        <Button className="gap-2" onClick={shareLocation} disabled={locating}>
          {locating ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Share2 className="h-4 w-4" aria-hidden="true" />
          )}
          مشاركة موقعي الحالي
        </Button>
      </div>

      <div className="relative mt-5 overflow-hidden rounded-2xl border border-border">
        <MapContainer
          center={MAKKAH_CENTER}
          zoom={12}
          scrollWheelZoom={false}
          className="h-[360px] w-full sm:h-[440px]"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FlyTo position={userLocation} />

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
                    <p className="text-xs text-muted-foreground">
                      السعة الاستيعابية: {category.total} مصلٍّ
                    </p>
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
              radius={10}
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