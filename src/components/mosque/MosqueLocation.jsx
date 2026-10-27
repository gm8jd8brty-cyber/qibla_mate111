import React from "react";
import { ExternalLink, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MosqueLocation({ mosque }) {
  const hasCoordinates =
    typeof mosque.latitude === "number" && typeof mosque.longitude === "number";

  if (!hasCoordinates && !mosque.address && !mosque.district) return null;

  const mapsUrl = hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${mosque.latitude},${mosque.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${mosque.name_ar} مكة المكرمة`
      )}`;

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <h2 className="font-heading text-xl font-bold text-foreground">الموقع الجغرافي</h2>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 text-sm text-muted-foreground">
          {mosque.district && <p className="text-base text-foreground">{mosque.district}</p>}
          {mosque.address && <p>{mosque.address}</p>}
          {hasCoordinates && (
            <p dir="ltr" className="font-mono text-xs">
              {mosque.latitude.toFixed(5)}, {mosque.longitude.toFixed(5)}
            </p>
          )}
        </div>
        <Button asChild variant="outline" className="gap-2">
          <a href={mapsUrl} target="_blank" rel="noreferrer">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            عرض على الخريطة
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </Button>
      </div>
    </section>
  );
}