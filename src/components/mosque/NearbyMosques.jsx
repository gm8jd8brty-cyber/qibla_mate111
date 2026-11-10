import React, { useEffect, useMemo, useState } from "react";
import { Loader2, LocateFixed, WifiOff } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import MosqueCard from "@/components/MosqueCard";
import EmptyState from "@/components/EmptyState";
import StatusNotice from "@/components/StatusNotice";
import MosquesMap from "@/components/mosque/MosquesMap";
import useUserLocation from "@/hooks/useUserLocation";
import useOnlineStatus from "@/hooks/useOnlineStatus";
import { APP_STATES } from "@/lib/statusMessages";
import { HARAM_CENTER, distanceKm, hasCoordinates } from "@/lib/geo";

const RADIUS_OPTIONS = [
  { value: null, label: "كل المسافات" },
  { value: 5, label: "٥ كم" },
  { value: 10, label: "١٠ كم" },
  { value: 20, label: "٢٠ كم" },
  { value: 50, label: "٥٠ كم" },
];

export default function NearbyMosques() {
  const { position, status, requestLocation } = useUserLocation();
  const online = useOnlineStatus();
  const [mosques, setMosques] = useState([]);
  const [loading, setLoading] = useState(true);
  const [radius, setRadius] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = () => setReloadKey((key) => key + 1);

  useEffect(() => {
    if (!online) return undefined;
    let active = true;
    setLoading(true);

    base44.entities.Mosques.list({ sort: "name_ar", limit: 500 })
      .then((page) => {
        if (!active) return;
        setMosques(page.items || []);
      })
      .catch(() => {
        if (active) setMosques([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [online, reloadKey]);

  const reference = position || HARAM_CENTER;
  const usingFallback = status === "denied" || status === "unsupported";

  const nearby = useMemo(
    () =>
      mosques
        .filter(hasCoordinates)
        .map((mosque) => ({
          ...mosque,
          distance: distanceKm(reference, [mosque.latitude, mosque.longitude]),
        }))
        .filter((mosque) => radius === null || mosque.distance <= radius)
        .sort((a, b) => a.distance - b.distance),
    [mosques, reference[0], reference[1], radius]
  );

  const isLoading = loading || status === "locating";

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">المساجد القريبة منك</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {radius === null
              ? "جميع المساجد المسجلة، مرتبة من الأقرب إلى موقعك إلى الأبعد."
              : `المساجد ضمن ${radius} كم من موقعك، مرتبة من الأقرب إلى الأبعد.`}
          </p>
        </div>
        <Button className="gap-2" onClick={requestLocation} disabled={status === "locating"}>
          {status === "locating" ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
          )}
          تحديد موقعي
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">نطاق المسافة:</span>
        {RADIUS_OPTIONS.map((option) => (
          <button
            key={option.label}
            type="button"
            onClick={() => setRadius(option.value)}
            className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
              radius === option.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-foreground hover:border-primary/40"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {usingFallback && (
        <div className="mt-4">
          <StatusNotice
            title={
              status === "denied"
                ? APP_STATES.locationNotAllowed.title
                : "تحديد الموقع غير مدعوم"
            }
            message={
              status === "denied"
                ? APP_STATES.locationNotAllowed.message
                : "متصفح جهازك لا يدعم تحديد الموقع"
            }
            note="نعرض المساجد القريبة من المسجد الحرام مؤقتًا."
          >
            <Button size="sm" variant="outline" onClick={requestLocation}>
              إعادة المحاولة
            </Button>
          </StatusNotice>
        </div>
      )}

      {!online ? (
        <div className="mt-5">
          <StatusNotice
            tone="error"
            icon={WifiOff}
            title={APP_STATES.offline.title}
            message={APP_STATES.offline.message}
          >
            <Button size="sm" variant="outline" onClick={reload}>
              إعادة المحاولة
            </Button>
          </StatusNotice>
        </div>
      ) : isLoading ? (
        <div className="mt-5 space-y-5">
          <div className="h-[320px] animate-pulse rounded-2xl border border-border bg-secondary/50" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-56 animate-pulse rounded-2xl border border-border bg-secondary/50"
              />
            ))}
          </div>
        </div>
      ) : mosques.length === 0 ? (
        <div className="mt-5">
          <StatusNotice
            title={APP_STATES.mosqueDataUnavailable.title}
            message={APP_STATES.mosqueDataUnavailable.message}
          >
            <Button size="sm" variant="outline" onClick={reload}>
              إعادة المحاولة
            </Button>
          </StatusNotice>
        </div>
      ) : (
        <>
          <div className="mt-5">
            <MosquesMap mosques={nearby} userLocation={position} radiusKm={radius} />
          </div>

          <div className="mt-8">
            {nearby.length === 0 ? (
              <EmptyState
                title={
                  radius === null ? "لا توجد مساجد مسجلة" : `لا توجد مساجد ضمن ${radius} كم من موقعك`
                }
                description="جرّب زر «تحديد موقعي» لتحديث موقعك، أو استعرض كل المساجد المسجلة بالأسفل."
              >
                <Button variant="outline" onClick={requestLocation}>
                  تحديد موقعي
                </Button>
              </EmptyState>
            ) : (
              <>
                <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    {usingFallback ? "قريب من المسجد الحرام" : "قريب منك"}
                  </h3>
                  <p className="text-sm text-muted-foreground">{nearby.length} مسجدًا</p>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {nearby.map((mosque) => (
                    <MosqueCard key={mosque.id} mosque={mosque} distanceKm={mosque.distance} />
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}