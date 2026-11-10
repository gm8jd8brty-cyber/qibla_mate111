import React from "react";
import { cn } from "@/lib/utils";
import { getMosqueCategory } from "@/lib/mosqueCategory";

export default function MosqueCategoryBadge({ mosque, className }) {
  const category = getMosqueCategory(mosque);

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-medium",
        category.badgeClass,
        className
      )}
    >
      {category.name}
    </span>
  );
}