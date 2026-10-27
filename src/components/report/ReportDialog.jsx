import React, { useState } from "react";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const REPORT_TYPES = [
  "الموقع غير صحيح",
  "معلومات المرافق غير صحيحة",
  "الخدمة غير متوفرة",
  "معلومات أخرى",
];

export default function ReportDialog({ mosque, user, open, onOpenChange }) {
  const [reportType, setReportType] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const handleOpenChange = (next) => {
    if (!next) {
      setReportType("");
      setDescription("");
      setError("");
      setDone(false);
    }
    onOpenChange(next);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!reportType) {
      setError("يرجى اختيار نوع الخطأ");
      return;
    }
    if (description.trim().length < 5) {
      setError("يرجى كتابة وصف مختصر للمشكلة");
      return;
    }

    setSaving(true);
    try {
      await base44.entities.MosqueReports.create({
        mosque_id: mosque.id,
        mosque_name: mosque.name_ar,
        user_id: user?.id || "",
        user_email: user?.email || "",
        report_type: reportType,
        description: description.trim(),
        status: "قيد المراجعة",
      });
      setDone(true);
    } catch (err) {
      setError("تعذر إرسال البلاغ، يرجى المحاولة مرة أخرى");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md" dir="rtl">
        {done ? (
          <div className="py-4 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Check className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-heading text-xl font-bold text-foreground">تم إرسال البلاغ</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              شكرًا لك، وصل بلاغك وسيساعدنا في تحسين دقة معلومات المساجد
            </p>
            <Button className="mt-6 w-full" onClick={() => handleOpenChange(false)}>
              إغلاق
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-xl">الإبلاغ عن خطأ</DialogTitle>
              <DialogDescription>
                ساعدنا في تصحيح المعلومات غير الصحيحة عن هذا المسجد.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>اسم المسجد</Label>
                <div className="rounded-lg border border-border bg-secondary/60 px-3 py-2.5 text-sm text-foreground">
                  {mosque.name_ar}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="report-type">نوع الخطأ</Label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger id="report-type" className="h-11">
                    <SelectValue placeholder="اختر نوع الخطأ" />
                  </SelectTrigger>
                  <SelectContent>
                    {REPORT_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="report-description">وصف مختصر للمشكلة</Label>
                <Textarea
                  id="report-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="اكتب وصفًا موجزًا للخطأ الذي لاحظته..."
                  rows={4}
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
                  "إرسال البلاغ"
                )}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}