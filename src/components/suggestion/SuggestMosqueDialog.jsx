import React, { useState } from "react";
import { AlertCircle, Check, Loader2, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const EMPTY_FORM = { name_ar: "", district: "", location: "", notes: "" };

export default function SuggestMosqueDialog() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const updateField = (field) => (event) =>
    setForm((previous) => ({ ...previous, [field]: event.target.value }));

  const handleOpenChange = (next) => {
    if (!next) {
      setForm(EMPTY_FORM);
      setError("");
      setDone(false);
    }
    setOpen(next);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name_ar.trim() || !form.district.trim() || !form.location.trim()) {
      setError("يرجى إكمال اسم المسجد والحي والموقع");
      return;
    }

    setSaving(true);
    try {
      await base44.entities.MosqueSuggestions.create({
        name_ar: form.name_ar.trim(),
        district: form.district.trim(),
        location: form.location.trim(),
        notes: form.notes.trim(),
        status: "قيد المراجعة",
        user_id: user?.id || "",
        user_email: user?.email || "",
      });
      setDone(true);
    } catch (err) {
      setError("تعذر إرسال الاقتراح، يرجى المحاولة مرة أخرى");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Plus className="h-4 w-4" aria-hidden="true" />
          اقترح مسجدًا
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md" dir="rtl">
        {done ? (
          <div className="py-4 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Check className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-heading text-xl font-bold text-foreground">
              تم إرسال الاقتراح
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              شكرًا لك، اقتراحك قيد المراجعة وسيُراجع قبل إضافته إلى دليل المساجد
            </p>
            <Button className="mt-6 w-full" onClick={() => handleOpenChange(false)}>
              إغلاق
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-xl">اقتراح إضافة مسجد</DialogTitle>
              <DialogDescription>
                أضف بيانات مسجد غير موجود في الدليل، وسيُراجع الاقتراح قبل نشره.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="suggest-name">اسم المسجد</Label>
                <Input
                  id="suggest-name"
                  value={form.name_ar}
                  onChange={updateField("name_ar")}
                  placeholder="مثال: مسجد الرحمة"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="suggest-district">الحي</Label>
                <Input
                  id="suggest-district"
                  value={form.district}
                  onChange={updateField("district")}
                  placeholder="مثال: العزيزية"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="suggest-location">الموقع</Label>
                <Input
                  id="suggest-location"
                  value={form.location}
                  onChange={updateField("location")}
                  placeholder="وصف الموقع أو رابط الخريطة"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="suggest-notes">وصف إضافي (اختياري)</Label>
                <Textarea
                  id="suggest-notes"
                  value={form.notes}
                  onChange={updateField("notes")}
                  placeholder="أي معلومات تساعدنا في التعرف على المسجد..."
                  rows={3}
                />
              </div>

              {error && (
                <p className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full gap-2" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    جارٍ الإرسال...
                  </>
                ) : (
                  "إرسال الاقتراح"
                )}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}