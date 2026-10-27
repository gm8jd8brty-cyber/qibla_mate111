import React from "react";
import { Accessibility, Car, Droplets, Heart, Info, Store } from "lucide-react";

const ICON_RULES = [
  { keywords: ["بقالة", "سوق", "مطعم", "مخبز", "تموينات"], icon: Store },
  { keywords: ["مغسلة", "غسيل", "وضوء", "دورات", "مياه"], icon: Droplets },
  { keywords: ["صيدلية", "عيادة", "طبي", "إسعاف"], icon: Heart },
  { keywords: ["مواقف", "سيارات", "موقف"], icon: Car },
  { keywords: ["إعاقة", "ذوي", "كرسي"], icon: Accessibility },
];

const iconFor = (text) => {
  const rule = ICON_RULES.find((item) =>
    item.keywords.some((keyword) => text.includes(keyword))
  );
  return rule ? rule.icon : Info;
};

export default function MosqueServicesList({ services = [] }) {
  if (!services.length) return null;

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <h2 className="font-heading text-xl font-bold text-foreground">الخدمات والمرافق القريبة</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {services.map((service) => {
          const Icon = iconFor(`${service.service_type || ""} ${service.name || ""}`);
          return (
            <li key={service.id} className="flex items-start gap-3 rounded-2xl bg-secondary/60 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-medium text-foreground">
                  {service.name || service.service_type}
                </span>
                {service.name && (
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {service.service_type}
                  </span>
                )}
                {service.distance_meters ? (
                  <span className="mt-1 block text-xs text-muted-foreground">
                    على بعد {service.distance_meters} متر
                  </span>
                ) : null}
                {service.available === false && (
                  <span className="mt-1 block text-xs text-destructive">غير متوفرة حاليًا</span>
                )}
                {service.notes && (
                  <span className="mt-1 block text-sm text-muted-foreground">{service.notes}</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}