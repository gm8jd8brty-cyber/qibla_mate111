import React, { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import MosqueCategoryBadge from "@/components/mosque/MosqueCategoryBadge";
import { getMosqueCategory } from "@/lib/mosqueCategory";

const FEATURES = [
  { key: "friday_sermon", label: "خطبة الجمعة" },
  { key: "eid_prayer", label: "صلاة وخطبة العيد" },
  { key: "quran_memorization", label: "حلقات تحفيظ القرآن" },
  { key: "restrooms", label: "دورات المياه" },
  { key: "parking", label: "المواقف" },
  { key: "accessibility", label: "خدمات ذوي الإعاقة" },
];

const TEXT_FIELDS = ["name_ar", "name_en", "district", "address", "image_url", "notes"];
const NUMBER_FIELDS = [
  "mosque_number",
  "latitude",
  "longitude",
  "capacity_men",
  "capacity_women",
  "prayer_halls_count",
];

const emptyForm = {
  ...Object.fromEntries(TEXT_FIELDS.map((key) => [key, ""])),
  ...Object.fromEntries(NUMBER_FIELDS.map((key) => [key, ""])),
  ...Object.fromEntries(FEATURES.map((feature) => [feature.key, false])),
};

const buildInitialForm = (mosque) => {
  if (!mosque) return emptyForm;

  const values = { ...emptyForm };
  TEXT_FIELDS.forEach((key) => {
    values[key] = mosque[key] ?? "";
  });
  NUMBER_FIELDS.forEach((key) => {
    values[key] = mosque[key] === undefined || mosque[key] === null ? "" : String(mosque[key]);
  });
  FEATURES.forEach((feature) => {
    values[feature.key] = mosque[feature.key] === true;
  });
  return values;
};

export default function MosqueForm({ mosque, onSaved, onCancel }) {
  const [form, setForm] = useState(() => buildInitialForm(mosque));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const capacities = {
    capacity_men: Number(form.capacity_men) || 0,
    capacity_women: Number(form.capacity_women) || 0,
  };
  const category = getMosqueCategory(capacities);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name_ar.trim()) {
      setError("اسم المسجد مطلوب.");
      return;
    }

    setSaving(true);
    setError("");

    const classifications = await base44.entities.MosqueClassifications.list({ limit: 100 });
    const matched = (classifications.items || []).find((item) => item.name === category.name);

    const payload = { ...capacities };
    TEXT_FIELDS.forEach((key) => {
      payload[key] = form[key].trim() || undefined;
    });
    ["mosque_number", "latitude", "longitude", "prayer_halls_count"].forEach((key) => {
      const value = form[key].trim();
      payload[key] = value ? Number(value) : undefined;
    });
    FEATURES.forEach((feature) => {
      payload[feature.key] = form[feature.key];
    });
    payload.classification_id = matched?.id ?? mosque?.classification_id;

    if (mosque) {
      await base44.entities.Mosques.update(mosque.id, payload);
    } else {
      await base44.entities.Mosques.create(payload);
    }

    setSaving(false);
    onSaved?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-3xl border border-border bg-card p-6">
        <h2 className="font-heading text-xl font-bold text-foreground">التصنيف التلقائي</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          يُحسب التصنيف من مجموع الطاقة الاستيعابية للرجال والنساء: أقل من 500 «مسجد»، ومن 500 إلى
          أقل من 2000 «جامع»، و2000 فأكثر «جامع كبير».
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <MosqueCategoryBadge mosque={capacities} />
          <span className="text-sm text-muted-foreground">
            مجموع السعة: {category.total} مصلٍّ
          </span>
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-6">
        <h2 className="font-heading text-xl font-bold text-foreground">بيانات المسجد</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="name_ar">اسم المسجد بالعربية *</Label>
            <Input
              id="name_ar"
              value={form.name_ar}
              onChange={(event) => update("name_ar", event.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="name_en">الاسم بالإنجليزية</Label>
            <Input
              id="name_en"
              dir="ltr"
              value={form.name_en}
              onChange={(event) => update("name_en", event.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="mosque_number">رقم المسجد</Label>
            <Input
              id="mosque_number"
              inputMode="numeric"
              value={form.mosque_number}
              onChange={(event) => update("mosque_number", event.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="district">الحي</Label>
            <Input
              id="district"
              value={form.district}
              onChange={(event) => update("district", event.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="address">العنوان</Label>
            <Input
              id="address"
              value={form.address}
              onChange={(event) => update("address", event.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="latitude">خط العرض</Label>
            <Input
              id="latitude"
              dir="ltr"
              inputMode="decimal"
              value={form.latitude}
              onChange={(event) => update("latitude", event.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="longitude">خط الطول</Label>
            <Input
              id="longitude"
              dir="ltr"
              inputMode="decimal"
              value={form.longitude}
              onChange={(event) => update("longitude", event.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="capacity_men">الطاقة الاستيعابية للرجال</Label>
            <Input
              id="capacity_men"
              inputMode="numeric"
              value={form.capacity_men}
              onChange={(event) => update("capacity_men", event.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="capacity_women">الطاقة الاستيعابية للنساء</Label>
            <Input
              id="capacity_women"
              inputMode="numeric"
              value={form.capacity_women}
              onChange={(event) => update("capacity_women", event.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="prayer_halls_count">عدد المصليات</Label>
            <Input
              id="prayer_halls_count"
              inputMode="numeric"
              value={form.prayer_halls_count}
              onChange={(event) => update("prayer_halls_count", event.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="image_url">رابط صورة المسجد</Label>
            <Input
              id="image_url"
              dir="ltr"
              value={form.image_url}
              onChange={(event) => update("image_url", event.target.value)}
              className="mt-2"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="notes">ملاحظات</Label>
            <Textarea
              id="notes"
              value={form.notes}
              onChange={(event) => update("notes", event.target.value)}
              className="mt-2"
              rows={3}
            />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-6">
        <h2 className="font-heading text-xl font-bold text-foreground">المرافق</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <div key={feature.key} className="flex items-center justify-between gap-3">
              <Label htmlFor={feature.key}>{feature.label}</Label>
              <Switch
                id={feature.key}
                checked={form[feature.key]}
                onCheckedChange={(checked) => update(feature.key, checked)}
              />
            </div>
          ))}
        </div>
      </section>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" className="gap-2" disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          حفظ المسجد
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          إلغاء
        </Button>
      </div>
    </form>
  );
}