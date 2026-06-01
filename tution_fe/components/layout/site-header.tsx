"use client";

import Link from "next/link";
import { Menu, Sparkles, MoonStar, PanelsTopLeft, SunMedium } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { brand, primaryNavigation, quickAuthLinks } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
      <div className="page-shell flex h-20 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-cyan-500 to-sky-400 shadow-lg shadow-blue-200/70">
            <PanelsTopLeft className="h-5 w-5 text-white" />
          </span>
          <span>
            <span className="block text-lg font-bold tracking-tight text-slate-950">{brand.name}</span>
            <span className="block text-xs uppercase tracking-[0.24em] text-slate-500">Tuition platform</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-slate-200 bg-white/90 p-1 shadow-sm shadow-slate-200/50 lg:flex">
          {primaryNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition hover:bg-sky-50 hover:text-blue-700",
                pathname === item.href ? "bg-sky-100 text-blue-700" : "text-slate-600",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {quickAuthLinks.map((link) => (
            <Button key={link.href} variant={link.label === "Login" ? "outline" : "secondary"} size="sm" asChild>
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
          <Button variant="ghost" size="sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark") }>
            {mounted ? theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          </Button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Button variant="ghost" size="sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark") }>
            {mounted ? theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setMenuOpen(true)}>
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}