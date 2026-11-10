import React, { useState } from "react";
import { CircleMarker, MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

const ACCENT_COLOR = "#c99a2e";

export default function ShareLocation() {
  const { toast } = useToast();
  const [location, setLocation] = useState(null);
  const [locating, setLocating] = useState(false);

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
        setLocation([lat, lng]);
        setLocating(false);

        const url = `https://www.google.com/maps?q=${lat},${lng}`;

        if (typeof navigator.share === "function") {
          try {
            await navigator.share({
              title: "موقعي الحالي",
              text: "موقعي الحالي على الخريطة",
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">شارك موقعك الحالي</h2>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
            زر واحد يشارك موقعك عبر تطبيقات جهازك، وإن لم تكن المشاركة متاحة ينسخ رابطاً يمكنك لصقه
            في أي مكان.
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

      {location && (
        <div className="mt-5 overflow-hidden rounded-2xl border border-border">
          <MapContainer
            center={location}
            zoom={15}
            scrollWheelZoom={false}
            className="h-[260px] w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <CircleMarker
              center={location}
              radius={10}
              pathOptions={{
                color: "#fcfbf8",
                weight: 3,
                fillColor: ACCENT_COLOR,
                fillOpacity: 1,
              }}
            />
          </MapContainer>
        </div>
      )}
    </section>
  );
}