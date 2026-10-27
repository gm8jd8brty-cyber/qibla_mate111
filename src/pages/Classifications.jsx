import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import ClassificationCard from "@/components/ClassificationCard";
import MosqueCard from "@/components/MosqueCard";
import EmptyState from "@/components/EmptyState";

export default function Classifications() {
  const [classifications, setClassifications] = useState([]);
  const [counts, setCounts] = useState({});
  const [selected, setSelected] = useState(null);
  const [mosques, setMosques] = useState([]);
  const [servicesByMosque, setServicesByMosque] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingMosques, setLoadingMosques] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const page = await base44.entities.MosqueClassifications.list({
        sort: "sort_order",
        limit: 100,
      });
      const list = page.items || [];
      const totals = await Promise.all(
        list.map((classification) =>
          base44.entities.Mosques.count({ classification_id: classification.id })
        )
      );
      if (!active) return;
      setClassifications(list);
      setCounts(Object.fromEntries(list.map((classification, index) => [classification.id, totals[index]])));
      setLoading(false);
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const selectClassification = async (classification) => {
    setSelected(classification);
    setLoadingMosques(true);
    const page = await base44.entities.Mosques.filter(
      { classification_id: classification.id },
      { sort: "mosque_number", limit: 30 }
    );
    const items = page.items || [];
    const services = items.length
      ? await base44.entities.MosqueServices.filter({
          mosque_id: { $in: items.map((mosque) => mosque.id) },
        })
      : [];
    const grouped = {};
    services.forEach((service) => {
      grouped[service.mosque_id] = [...(grouped[service.mosque_id] || []), service];
    });
    setMosques(items);
    setServicesByMosque(grouped);
    setLoadingMosques(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <header className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
          تصنيفات المساجد
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          اختر تصنيفًا لعرض المساجد التابعة له، مثل الجوامع والمساجد الصغيرة.
        </p>
      </header>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl border border-border bg-card/60"
            />
          ))}
        </div>
      ) : classifications.length === 0 ? (
        <EmptyState
          title="لا توجد تصنيفات مسجلة"
          description="لم تُضف أي تصنيفات للمساجد إلى قاعدة البيانات بعد."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classifications.map((classification) => (
            <ClassificationCard
              key={classification.id}
              classification={classification}
              count={counts[classification.id] ?? 0}
              active={selected?.id === classification.id}
              onClick={() => selectClassification(classification)}
            />
          ))}
        </div>
      )}

      {selected && (
        <section className="mt-12">
          <h2 className="font-heading text-2xl font-bold text-foreground">
            مساجد تصنيف «{selected.name}»
          </h2>

          {loadingMosques ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-64 animate-pulse rounded-2xl border border-border bg-card/60"
                />
              ))}
            </div>
          ) : mosques.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="لا توجد مساجد في هذا التصنيف"
                description="لم تُسجّل أي مساجد تتبع هذا التصنيف حتى الآن."
              />
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {mosques.map((mosque) => (
                <MosqueCard
                  key={mosque.id}
                  mosque={mosque}
                  classificationName={selected.name}
                  services={servicesByMosque[mosque.id] || []}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}