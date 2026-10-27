import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_OPTIONS = ["قيد المراجعة", "تمت المراجعة", "مرفوض"];

export default function ReportCard({ report, onStatusChange }) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-lg font-bold text-foreground">
            {report.mosque_name || "مسجد غير محدد"}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{report.report_type}</p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
          #{String(report.id).slice(-6)}
        </span>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-foreground">{report.description}</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
        <span>{report.user_email || "بلاغ من زائر غير مسجل"}</span>
        <span>{new Date(report.created_date).toLocaleDateString("en-GB")}</span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="text-xs text-muted-foreground">حالة البلاغ</span>
        <Select
          value={report.status || "قيد المراجعة"}
          onValueChange={(value) => onStatusChange(report, value)}
        >
          <SelectTrigger className="h-9 w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </article>
  );
}