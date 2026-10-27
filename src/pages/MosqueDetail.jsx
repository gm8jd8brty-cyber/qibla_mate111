import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, ArrowRight, MapPin } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { useAuth } from "@/lib/AuthContext";
import NotFound from "@/pages/NotFound";
import MosqueFacts from "@/components/mosque/MosqueFacts";
import MosqueLocation from "@/components/mosque/MosqueLocation";
import MosqueServicesList from "@/components/mosque/MosqueServicesList";
import RatingsSection from "@/components/RatingsSection";
import ReportDialog from "@/components/report/ReportDialog";

export default function MosqueDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [mosque, setMosque] = useState(null);
  const [classification, setClassification] = useState(null);
  const [services, setServices] = useState([]);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      let record = null;
      try {
        record = await base44.entities.Mosques.get(id);
      } catch (err) {
        record = null;
      }

      if (!active) return;

      if (!record) {
        setMosque(null);
        setLoading(false);
        return;
      }

      const [classifications, servicePage] = await Promise.all([
        record.classification_id
          ? base44.entities.MosqueClassifications.filter({ id: record.classification_id })
          : Promise.resolve([]),
        base44.entities.MosqueServices.filter(
          { mosque_id: record.id },
          { sort: "service_type", limit: 100 }
        ),
      ]);

      if (!active) return;

      setMosque(record);
      setClassification(classifications?.[0] || null);
      setServices(servicePage?.items || []);
      setLoading(false);
    };

    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <div className="h-72 animate-pulse rounded-3xl border border-border bg-card/60" />
      </div>
    );
  }

  if (!mosque) {
    return (
      <NotFound
        title="المسجد غير موجود"
        description="لم نتمكن من العثور على بيانات هذا المسجد، ربما تم حذفه أو أن الرابط غير صحيح."
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          كل المساجد
        </Link>
        <Button variant="outline" className="gap-2" onClick={() => setReportOpen(true)}>
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          الإبلاغ عن خطأ
        </Button>
      </div>

      <header className="overflow-hidden rounded-3xl border border-border bg-card">
        {mosque.image_url && (
          <div className="h-52 w-full overflow-hidden bg-secondary sm:h-72">
            <Image
              src={mosque.image_url}
              alt={`صورة ${mosque.name_ar}`}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            {classification && (
              <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
                {classification.name}
              </span>
            )}
            {mosque.mosque_number ? (
              <span className="rounded-full border border-accent/40 px-3 py-1 text-xs text-muted-foreground">
                مسجد رقم {mosque.mosque_number}
              </span>
            ) : null}
            {mosque.district && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {mosque.district}
              </span>
            )}
          </div>

          <h1 className="mt-4 font-heading text-3xl font-bold leading-tight text-foreground sm:text-4xl">
            {mosque.name_ar}
          </h1>
          {mosque.name_en && (
            <p dir="ltr" className="mt-2 text-sm text-muted-foreground">
              {mosque.name_en}
            </p>
          )}
        </div>
      </header>

      <div className="mt-6 space-y-6">
        <MosqueFacts mosque={mosque} />
        <MosqueServicesList services={services} />
        <MosqueLocation mosque={mosque} />
        {mosque.notes && (
          <section className="rounded-3xl border border-border bg-card p-6">
            <h2 className="font-heading text-xl font-bold text-foreground">ملاحظات</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{mosque.notes}</p>
          </section>
        )}
        <RatingsSection mosqueId={mosque.id} user={user} />
      </div>

      <ReportDialog
        mosque={mosque}
        user={user}
        open={reportOpen}
        onOpenChange={setReportOpen}
      />
    </div>
  );
}