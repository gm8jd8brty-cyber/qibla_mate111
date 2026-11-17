import React from "react";
import { Link, NavLink } from "react-router-dom";
import { LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/lib/AuthContext";

const navItems = [
  { to: "/", label: "الرئيسية" },
  { to: "/classifications", label: "التصنيفات" },
];

const linkClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm transition-colors ${
    isActive
      ? "bg-primary text-primary-foreground"
      : "text-muted-foreground hover:text-primary"
  }`;

export default function SiteHeader() {
  const { user, isAuthenticated, logout } = useAuth();
  const isAdmin = user?.role === "admin";

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
        <Link to="/" aria-label="رفيق القبلة">
          <Logo showTagline={false} />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === "/"} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          {isAdmin && (
            <>
              <NavLink to="/admin/reports" className={linkClass}>
                البلاغات
              </NavLink>
              <NavLink to="/admin/suggestions" className={linkClass}>
                الاقتراحات
              </NavLink>
            </>
          )}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          {isAuthenticated ? (
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-muted-foreground hover:text-primary"
              onClick={() => logout()}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              خروج
            </Button>
          ) : (
            <Button asChild size="sm" className="gap-1.5">
              <Link to="/login">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                تسجيل الدخول
              </Link>
            </Button>
          )}
        </div>
      </div>

      <nav className="flex items-center gap-2 overflow-x-auto border-t border-border/60 px-5 py-2 md:hidden">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === "/"} className={linkClass}>
            {item.label}
          </NavLink>
        ))}
        {isAdmin && (
          <>
            <NavLink to="/admin/reports" className={linkClass}>
              البلاغات
            </NavLink>
            <NavLink to="/admin/suggestions" className={linkClass}>
              الاقتراحات
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}