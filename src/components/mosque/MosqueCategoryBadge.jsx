import React from "react";
import { cn } from "@/lib/utils";
import { getMosqueCategory } from "@/lib/mosqueCategory";

export default function MosqueCategoryBadge({ mosque, className }) {
  const category = getMosqueCategory(mosque);
  const Icon = category.icon;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
        category.badgeClass,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {category.name}
    </span>
  );
}