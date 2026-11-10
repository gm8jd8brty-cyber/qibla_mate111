import React from "react";
import { Link } from "react-router-dom";
import { MapPinOff } from "lucide-react";

export default function MosquesWithoutCoords({ mosques = [] }) {
  if (!mosques.length) return null;

  return (
    <section className="mt-10 rounded-3xl border border-border bg-card/60 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <MapPinOff className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-heading text-lg font-bold text-foreground">
            مساجد بدون إحداثيات ({mosques.length})
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            هذه المساجد لا تحتوي على خط عرض وخط طول، لذلك لا تظهر على الخريطة ولا تُحسب لها مسافة.
          </p>
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2">
        {mosques.map((mosque) => (
          <li key={mosque.id}>
            <Link
              to={`/mosque/${mosque.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs text-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              {mosque.name_ar}
              {mosque.district && (
                <span className="text-muted-foreground">· {mosque.district}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}