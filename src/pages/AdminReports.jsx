import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import ReportCard from "@/components/admin/ReportCard";
import EmptyState from "@/components/EmptyState";

const FILTERS = [
  { value: "all", label: "الكل" },
  { value: "قيد المراجعة", label: "قيد المراجعة" },
  { value: "تمت المراجعة", label: "تمت المراجعة" },
  { value: "مرفوض", label: "مرفوض" },
];

export default function AdminReports() {
  const { user, isLoadingAuth } = useAuth();
  const [reports, setReports] = useState([]);
  const [pending, setPending] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const page = await base44.entities.MosqueReports.filter(
      statusFilter === "all" ? {} : { status: statusFilter },
      { sort: "-created_date", limit: 50 }
    );
    const pendingCount = await base44.entities.MosqueReports.count({ status: "قيد المراجعة" });
    setReports(page.items || []);
    setPending(pendingCount);
    setLoading(false);
  };

  useEffect(() => {
    if (!isLoadingAuth && user?.role === "admin") load();
  }, [statusFilter, isLoadingAuth, user?.role]);

  const changeStatus = async (report, status) => {
    setReports((previous) =>
      previous.map((item) => (item.id === report.id ? { ...item, status } : item))
    );
    setPending((previous) =>
      report.status === "قيد المراجعة" && status !== "قيد المراجعة" ? Math.max(previous - 1, 0) : previous
    );
    await base44.entities.MosqueReports.update(report.id, { status });
  };

  if (!isLoadingAuth && user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <EmptyState
          title="صفحة مخصصة للمشرفين"
          description="مراجعة بلاغات الزوار متاحة لحسابات الإدارة فقط."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
            مراجعة البلاغات
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            بلاغات الزوار عن المعلومات غير الصحيحة في بيانات المساجد. تغيير الحالة لا يعدّل بيانات
            المسجد نفسه.
          </p>
        </div>
        <span className="rounded-full bg-secondary px-4 py-1.5 text-xs text-secondary-foreground">
          قيد المراجعة: {pending}
        </span>
      </header>

      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setStatusFilter(filter.value)}
            className={`rounded-full px-4 py-2 text-sm transition-colors ${
              statusFilter === filter.value
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground hover:text-primary"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-2xl border border-border bg-card/60"
            />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          title="لا توجد بلاغات"
          description="لا توجد بلاغات مطابقة للحالة المحددة حاليًا."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {reports.map((report) => (
            <ReportCard key={report.id} report={report} onStatusChange={changeStatus} />
          ))}
        </div>
      )}
    </div>
  );
}