import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MapPin, Navigation, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import MosqueCategoryBadge from "@/components/mosque/MosqueCategoryBadge";
import { formatDistance } from "@/lib/geo";

export default function MosqueCard({ mosque, services = [], distanceKm = null }) {
  const serviceLabels = [...new Set(services.map((service) => service.service_type).filter(Boolean))];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
      {mosque.image_url && (
        <div className="h-40 w-full overflow-hidden bg-secondary">
          <Image
            src={mosque.image_url}
            alt={`صورة ${mosque.name_ar}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-xl font-bold leading-snug text-foreground">
            {mosque.name_ar}
          </h3>
          <MosqueCategoryBadge mosque={mosque} />
        </div>

        {mosque.name_en && (
          <p dir="ltr" className="text-xs text-muted-foreground">
            {mosque.name_en}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          {mosque.district && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
              {mosque.district}
            </span>
          )}
          {typeof distanceKm === "number" && (
            <span className="inline-flex items-center gap-1.5 font-medium text-primary">
              <Navigation className="h-4 w-4" aria-hidden="true" />
              {formatDistance(distanceKm)}
            </span>
          )}
          {mosque.capacity_men ? (
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-primary" aria-hidden="true" />
              يتسع لـ {mosque.capacity_men} مصلٍّ
            </span>
          ) : null}
        </div>

        {serviceLabels.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {serviceLabels.slice(0, 3).map((label) => (
              <span
                key={label}
                className="rounded-full bg-secondary/80 px-2.5 py-1 text-xs text-secondary-foreground"
              >
                {label}
              </span>
            ))}
            {serviceLabels.length > 3 && (
              <span className="rounded-full px-2.5 py-1 text-xs text-muted-foreground">
                +{serviceLabels.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-2">
          <Button asChild variant="outline" className="w-full gap-2 group-hover:bg-primary group-hover:text-primary-foreground">
            <Link to={`/mosque/${mosque.id}`}>
              عرض التفاصيل
              <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}