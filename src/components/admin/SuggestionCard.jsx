import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Check, Loader2, MapPin, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

const STATUS_STYLES = {
  "قيد المراجعة": "border-accent/40 bg-accent/15 text-foreground",
  "تمت الموافقة": "border-primary/30 bg-primary/10 text-primary",
  "مرفوض": "border-destructive/30 bg-destructive/10 text-destructive",
};

export default function SuggestionCard({ suggestion, onResolved }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [createdMosqueId, setCreatedMosqueId] = useState(suggestion.mosque_id || "");

  const approve = async () => {
    setBusy("approve");
    setError("");
    try {
      const mosque = await base44.entities.Mosques.create({
        name_ar: suggestion.name_ar,
        district: suggestion.district || "",
        address: suggestion.location || "",
        notes: suggestion.notes || "",
      });
      await base44.entities.MosqueSuggestions.update(suggestion.id, {
        status: "تمت الموافقة",
        mosque_id: mosque.id,
      });
      setCreatedMosqueId(mosque.id);
      onResolved(suggestion.id, "تمت الموافقة");
    } catch (err) {
      setError("تعذر اعتماد الاقتراح، يرجى المحاولة مرة أخرى");
    } finally {
      setBusy("");
    }
  };

  const reject = async () => {
    setBusy("reject");
    setError("");
    try {
      await base44.entities.MosqueSuggestions.update(suggestion.id, { status: "مرفوض" });
      onResolved(suggestion.id, "مرفوض");
    } catch (err) {
      setError("تعذر رفض الاقتراح، يرجى المحاولة مرة أخرى");
    } finally {
      setBusy("");
    }
  };

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-heading text-lg font-bold text-foreground">{suggestion.name_ar}</h3>
        <span
          className={`shrink-0 rounded-full border px-3 py-1 text-xs ${
            STATUS_STYLES[suggestion.status] || STATUS_STYLES["قيد المراجعة"]
          }`}
        >
          {suggestion.status}
        </span>
      </div>

      <dl className="mt-4 space-y-2 text-sm text-muted-foreground">
        <div className="flex items-start gap-2">
          <dt className="shrink-0">الحي:</dt>
          <dd className="text-foreground">{suggestion.district || "غير محدد"}</dd>
        </div>
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <dd className="break-all text-foreground">{suggestion.location || "غير محدد"}</dd>
        </div>
        {suggestion.notes && (
          <div className="flex items-start gap-2">
            <dt className="shrink-0">وصف:</dt>
            <dd className="leading-relaxed">{suggestion.notes}</dd>
          </div>
        )}
      </dl>

      {error && (
        <p className="mt-4 flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      {suggestion.status === "قيد المراجعة" ? (
        <div className="mt-5 flex gap-2">
          <Button size="sm" className="flex-1 gap-2" onClick={approve} disabled={Boolean(busy)}>
            {busy === "approve" ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="h-4 w-4" aria-hidden="true" />
            )}
            اعتماد وإضافة
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 gap-2"
            onClick={reject}
            disabled={Boolean(busy)}
          >
            {busy === "reject" ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <X className="h-4 w-4" aria-hidden="true" />
            )}
            رفض
          </Button>
        </div>
      ) : (
        createdMosqueId && (
          <Button asChild size="sm" variant="outline" className="mt-5">
            <Link to={`/admin/mosques/${createdMosqueId}/edit`}>استكمال بيانات المسجد</Link>
          </Button>
        )
      )}
    </article>
  );
}