import React from "react";
import { Check, LayoutGrid, Minus, Users } from "lucide-react";

const FEATURES = [
  { key: "quran_memorization", label: "حلقات تحفيظ القرآن" },
  { key: "friday_sermon", label: "خطبة الجمعة" },
  { key: "eid_prayer", label: "صلاة وخطبة العيد" },
  { key: "restrooms", label: "دورات المياه" },
  { key: "parking", label: "المواقف" },
  { key: "accessibility", label: "خدمات ذوي الإعاقة" },
];

export default function MosqueFacts({ mosque }) {
  const stats = [
    mosque.capacity_men
      ? { label: "الطاقة الاستيعابية للرجال", value: mosque.capacity_men, icon: Users }
      : null,
    mosque.capacity_women
      ? { label: "الطاقة الاستيعابية للنساء", value: mosque.capacity_women, icon: Users }
      : null,
    mosque.prayer_halls_count
      ? { label: "عدد المصليات", value: mosque.prayer_halls_count, icon: LayoutGrid }
      : null,
  ].filter(Boolean);

  const features = FEATURES.filter((feature) => typeof mosque[feature.key] === "boolean");

  if (!stats.length && !features.length) return null;

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <h2 className="font-heading text-xl font-bold text-foreground">السعة والمرافق</h2>

      {stats.length > 0 && (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-secondary/70 p-4">
              <stat.icon className="h-5 w-5 text-primary" aria-hidden="true" />
              <p className="mt-3 font-heading text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {features.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-2">
          {features.map((feature) => {
            const available = mosque[feature.key] === true;
            return (
              <li
                key={feature.key}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${
                  available
                    ? "border-primary/25 bg-primary/5 text-foreground"
                    : "border-border bg-muted text-muted-foreground"
                }`}
              >
                {available ? (
                  <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                ) : (
                  <Minus className="h-4 w-4" aria-hidden="true" />
                )}
                {feature.label}
                <span className="text-xs text-muted-foreground">
                  {available ? "متوفر" : "غير متوفر"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}