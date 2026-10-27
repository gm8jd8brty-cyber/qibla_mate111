import React from "react";
import { ChevronLeft } from "lucide-react";

export default function ClassificationCard({ classification, count = 0, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-5 text-start transition-all duration-300 ${
        active
          ? "border-primary bg-primary text-primary-foreground shadow-md"
          : "border-border bg-card hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg"
      }`}
    >
      <span className="min-w-0">
        <span className="block font-heading text-lg font-bold">{classification.name}</span>
        {classification.name_en && (
          <span
            dir="ltr"
            className={`mt-1 block text-xs ${active ? "text-primary-foreground/70" : "text-muted-foreground"}`}
          >
            {classification.name_en}
          </span>
        )}
        {classification.description && (
          <span
            className={`mt-2 block text-sm leading-relaxed ${
              active ? "text-primary-foreground/85" : "text-muted-foreground"
            }`}
          >
            {classification.description}
          </span>
        )}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-2">
        <span
          className={`rounded-full px-3 py-1 text-xs ${
            active ? "bg-primary-foreground/15" : "bg-secondary text-secondary-foreground"
          }`}
        >
          {count} مسجدًا
        </span>
        <ChevronLeft className={`h-5 w-5 ${active ? "" : "text-muted-foreground"}`} aria-hidden="true" />
      </span>
    </button>
  );
}