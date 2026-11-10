import React from "react";
import Logo from "@/components/Logo";

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-secondary/50">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-12 text-center sm:px-8">
        <Logo />
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
          مشروع «رفيق القبلة» يساعد زوار المسجد الحرام وسكان مكة المكرمة على التعرف على المساجد القريبة من
          الحرم، ومعرفة مواقعها وسعتها الاستيعابية والخدمات المتوفرة فيها.
        </p>
        <p className="text-xs text-muted-foreground">
          ساعدنا في تحسين دقة المعلومات عبر زر «الإبلاغ عن خطأ» في صفحة كل مسجد.
        </p>
      </div>
    </footer>
  );
}