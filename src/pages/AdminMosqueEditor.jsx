import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import MosqueForm from "@/components/admin/MosqueForm";

export default function AdminMosqueEditor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [mosque, setMosque] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;

    let active = true;
    setLoading(true);
    base44.entities.Mosques.get(id).then((record) => {
      if (!active) return;
      setMosque(record);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <header className="mb-6">
        <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
          {mosque ? "تعديل بيانات المسجد" : "إضافة مسجد"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          يُحدَّد تصنيف المسجد تلقائياً من مجموع الطاقة الاستيعابية، ولا يمكن اختياره يدوياً.
        </p>
      </header>

      {loading ? (
        <div className="h-72 animate-pulse rounded-3xl border border-border bg-card/60" />
      ) : (
        <MosqueForm
          mosque={mosque}
          onSaved={() => navigate("/admin/mosques")}
          onCancel={() => navigate("/admin/mosques")}
        />
      )}
    </div>
  );
}