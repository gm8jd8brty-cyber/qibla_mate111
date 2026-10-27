import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";

export default function NotFound({
  title = "الصفحة غير موجودة",
  description = "لم نتمكن من العثور على الصفحة التي تبحث عنها.",
}) {
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "prerender-status-code";
    meta.content = "404";
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5">
      <div className="w-full max-w-md text-center">
        <Logo className="mb-10 w-full justify-center" />
        <p className="font-heading text-6xl font-bold text-primary/20">٤٠٤</p>
        <h1 className="mt-4 font-heading text-2xl font-bold text-foreground">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
        <Button asChild className="mt-8">
          <Link to="/">العودة إلى الرئيسية</Link>
        </Button>
      </div>
    </div>
  );
}