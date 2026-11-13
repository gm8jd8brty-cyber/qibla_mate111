import React, { useEffect, useState } from "react";
import { Check, Loader2, MapPin, Search, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import MosqueCard from "@/components/MosqueCard";
import ShareLocation from "@/components/mosque/ShareLocation";
import NearbyMosques from "@/components/mosque/NearbyMosques";
import EmptyState from "@/components/EmptyState";

const PAGE_SIZE = 9;

export default function Home() {
  const [search, setSearch] = useState("");
  const [mosques, setMosques] = useState([]);
  const [servicesByMosque, setServicesByMosque] = useState({});
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  const buildQuery = (term) => {
    const value = term.trim();
    if (!value) return {};
    return {
      $or: [
        { name_ar: { $regex: value } },
        { name_en: { $regex: value } },
        { district: { $regex: value } },
      ],
    };
  };

  const groupServices = (services) => {
    const grouped = {};
    services.forEach((service) => {
      grouped[service.mosque_id] = [...(grouped[service.mosque_id] || []), service];
    });
    return grouped;
  };

  const fetchServices = async (items) => {
    if (!items.length) return [];
    return base44.entities.MosqueServices.filter({
      mosque_id: { $in: items.map((mosque) => mosque.id) },
    });
  };

  const loadFirstPage = async () => {
    setLoading(true);
    const query = buildQuery(search);
    const [page, count] = await Promise.all([
      base44.entities.Mosques.filter(query, { sort: "name_ar", limit: PAGE_SIZE }),
      base44.entities.Mosques.count(query),
    ]);
    const items = page.items || [];
    const services = await fetchServices(items);
    setMosques(items);
    setServicesByMosque(groupServices(services));
    setTotal(count);
    setNextCursor(page.next_cursor || null);
    setHasMore(Boolean(page.has_more));
    setLoading(false);
  };

  const loadMore = async () => {
    setLoadingMore(true);
    const page = await base44.entities.Mosques.filter(buildQuery(search), {
      sort: "name_ar",
      limit: PAGE_SIZE,
      cursor: nextCursor,
    });
    const items = page.items || [];
    const services = await fetchServices(items);
    setMosques((previous) => [...previous, ...items]);
    setServicesByMosque((previous) => ({ ...previous, ...groupServices(services) }));
    setNextCursor(page.next_cursor || null);
    setHasMore(Boolean(page.has_more));
    setLoadingMore(false);
  };



  useEffect(() => {
    const timer = setTimeout(loadFirstPage, search.trim() ? 350 : 0);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute -top-32 end-1/4 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 start-10 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-card px-4 py-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            مكة المكرمة — المساجد القريبة من المسجد الحرام
          </span>
          <h1 className="mt-6 max-w-3xl font-heading text-4xl font-bold leading-[1.3] text-foreground sm:text-5xl">
            رفيق القبلة — حيث تكون الصلاة أقرب
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            موقع يساعد زوار المسجد الحرام وسكان مكة المكرمة على التعرف على المساجد القريبة من الحرم،
            ومعرفة مواقعها وسعتها الاستيعابية والخدمات المتوفرة فيها.
          </p>

          <p className="mt-4 inline-flex max-w-2xl items-start gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            نسخة عملية أخف وأسرع من تطبيق «قبلة» — تعمل من المتصفح مباشرة، وتصفح المساجد لا يحتاج تسجيل دخول.
          </p>

          <div className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute end-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="ابحث باسم المسجد أو الحي..."
                className="h-12 pe-12 ps-4 text-base"
              />
            </div>
            {search && (
              <Button variant="outline" className="h-12 gap-2" onClick={() => setSearch("")}>
                <X className="h-4 w-4" aria-hidden="true" />
                مسح
              </Button>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
        <NearbyMosques />
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-6 sm:px-8">
        <ShareLocation />
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-heading text-2xl font-bold text-foreground">
            {search.trim() ? "نتائج البحث" : "المساجد المسجلة"}
          </h2>
          {!loading && <p className="text-sm text-muted-foreground">{total} مسجدًا</p>}
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl border border-border bg-card/60"
              />
            ))}
          </div>
        ) : mosques.length === 0 ? (
          <EmptyState
            title={search.trim() ? "لا توجد نتائج مطابقة" : "لا توجد مساجد مسجلة"}
            description={
              search.trim()
                ? "جرّب البحث باسم مسجد آخر أو باسم الحي."
                : "لم تُضف أي مساجد إلى قاعدة البيانات بعد."
            }
          >
            {search.trim() && (
              <Button variant="outline" onClick={() => setSearch("")}>
                عرض كل المساجد
              </Button>
            )}
          </EmptyState>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {mosques.map((mosque) => (
                <MosqueCard
                  key={mosque.id}
                  mosque={mosque}
                  services={servicesByMosque[mosque.id] || []}
                />
              ))}
            </div>

            {hasMore && (
              <div className="mt-8 flex justify-center">
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  عرض المزيد من المساجد
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}