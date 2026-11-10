import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import MosqueCategoryBadge from "@/components/mosque/MosqueCategoryBadge";
import EmptyState from "@/components/EmptyState";

const PAGE_SIZE = 20;

export default function AdminMosques() {
  const { user, isLoadingAuth } = useAuth();
  const [search, setSearch] = useState("");
  const [mosques, setMosques] = useState([]);
  const [total, setTotal] = useState(0);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === "admin";

  const buildQuery = (term) => {
    const value = term.trim();
    if (!value) return {};
    return {
      $or: [
        { name_ar: { $regex: value } },
        { district: { $regex: value } },
      ],
    };
  };

  useEffect(() => {
    if (isLoadingAuth || !isAdmin) return;

    let active = true;
    setLoading(true);
    const query = buildQuery(search);

    const timer = setTimeout(async () => {
      const [page, count] = await Promise.all([
        base44.entities.Mosques.filter(query, { sort: "name_ar", limit: PAGE_SIZE }),
        base44.entities.Mosques.count(query),
      ]);
      if (!active) return;
      setMosques(page.items || []);
      setTotal(count);
      setCursor(page.next_cursor || null);
      setHasMore(Boolean(page.has_more));
      setLoading(false);
    }, search.trim() ? 300 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, isLoadingAuth, isAdmin]);

  const loadMore = async () => {
    const page = await base44.entities.Mosques.filter(buildQuery(search), {
      sort: "name_ar",
      limit: PAGE_SIZE,
      cursor,
    });
    setMosques((previous) => [...previous, ...(page.items || [])]);
    setCursor(page.next_cursor || null);
    setHasMore(Boolean(page.has_more));
  };

  if (!isLoadingAuth && !isAdmin) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <EmptyState
          title="صفحة مخصصة للمشرفين"
          description="إدارة بيانات المساجد متاحة لحسابات الإدارة فقط."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
            إدارة المساجد
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            أضف مسجداً جديداً أو عدّل بيانات مسجد قائم، ويتحدّث تصنيفه تلقائياً.
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link to="/admin/mosques/new">إضافة مسجد</Link>
        </Button>
      </header>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="ابحث باسم المسجد أو الحي..."
          className="h-11 max-w-sm"
        />
        {!loading && <span className="text-sm text-muted-foreground">{total} مسجدًا</span>}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-20 animate-pulse rounded-2xl border border-border bg-card/60" />
          ))}
        </div>
      ) : mosques.length === 0 ? (
        <EmptyState title="لا توجد نتائج" description="جرّب البحث باسم آخر أو أضف مسجداً جديداً." />
      ) : (
        <div className="space-y-3">
          {mosques.map((mosque) => (
            <div
              key={mosque.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
            >
              <div className="min-w-0">
                <p className="font-heading text-lg font-bold text-foreground">{mosque.name_ar}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {mosque.district || "بدون حي"} · السعة:{" "}
                  {(Number(mosque.capacity_men) || 0) + (Number(mosque.capacity_women) || 0)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <MosqueCategoryBadge mosque={mosque} />
                <Button asChild variant="outline" size="sm">
                  <Link to={`/admin/mosques/${mosque.id}/edit`}>تعديل</Link>
                </Button>
                <Button asChild variant="ghost" size="sm">
                  <Link to={`/mosque/${mosque.id}`}>عرض</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-6 flex justify-center">
          <Button variant="outline" onClick={loadMore}>
            عرض المزيد
          </Button>
        </div>
      )}
    </div>
  );
}