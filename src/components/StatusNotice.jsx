import React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  warning: "border-accent/40 bg-accent/10",
  error: "border-destructive/30 bg-destructive/10",
  info: "border-border bg-secondary/50",
};

const ICON_TONES = {
  warning: "text-accent",
  error: "text-destructive",
  info: "text-primary",
};

export default function StatusNotice({
  title,
  message,
  note,
  tone = "warning",
  icon: Icon = AlertCircle,
  children,
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3",
        TONES[tone] || TONES.warning
      )}
    >
      <Icon className={cn("h-5 w-5 shrink-0", ICON_TONES[tone] || ICON_TONES.warning)} aria-hidden="true" />
      <div className="flex-1 text-sm leading-relaxed">
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-muted-foreground">{message}</p>
        {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
      </div>
      {children}
    </div>
  );
}