import React from "react";

export default function Logo({ className = "", showTagline = true }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground ring-1 ring-accent/50 transition-transform duration-300">
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 4.4c1.5 1.3 2.3 2.8 2.3 4.8H9.7c0-2 .8-3.5 2.3-4.8Z" />
          <path d="M6.8 20v-5.4a5.2 5.2 0 0 1 10.4 0V20" />
          <path d="M3.4 20v-6.6" />
          <path d="M20.6 20v-6.6" />
          <path d="M2 20h20" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-2xl font-bold text-foreground">رفيق القبلة</span>
        {showTagline && (
          <span className="mt-1 text-[11px] text-muted-foreground">حيث تكون الصلاة أقرب</span>
        )}
      </span>
    </span>
  );
}