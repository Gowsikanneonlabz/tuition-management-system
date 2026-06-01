"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  BellRing,
  BookOpen,
  CalendarClock,
  ChartColumnBig,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  ReceiptText,
  ScanLine,
  Search,
  Settings2,
  ShieldCheck,
  SunMedium,
  MoonStar,
  Users,
  UserRound,
  Wallet,
} from "lucide-react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { clearAuthSession } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { logout } from "@/services/auth.service";
import { clearAuthState } from "@/store/authSlice";
import { clearUserState } from "@/store/userSlice";
import type { AppDispatch } from "@/store";
import { useDispatch } from "react-redux";
import { brand } from "@/lib/constants";

type NavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
};

type NavSection = {
  label: string;
  items: NavItem[];
};

const roleNavigation = {
  admin: [
    {
      label: "Overview",
      items: [{ label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard }],
    },
    {
      label: "People",
      items: [
        { label: "Students", href: "/admin/students", icon: Users },
        { label: "Teachers", href: "/admin/teachers", icon: GraduationCap },
      ],
    },
    {
      label: "Operations",
      items: [
        { label: "Courses", href: "/admin/courses", icon: BookOpen },
        { label: "Attendance", href: "/admin/attendance", icon: CalendarClock },
        { label: "Payments", href: "/admin/payments", icon: Wallet },
        { label: "Exams", href: "/admin/exams", icon: ReceiptText },
        { label: "Announcements", href: "/admin/announcements", icon: MessageSquareText },
        { label: "Timetable", href: "/admin/timetable", icon: ScanLine },
      ],
    },
    {
      label: "System",
      items: [
        { label: "Analytics", href: "/admin/analytics", icon: ChartColumnBig },
        { label: "Settings", href: "/admin/settings", icon: Settings2 },
        { label: "Profile", href: "/admin/profile", icon: UserRound },
      ],
    },
  ],
  student: [
    {
      label: "Overview",
      items: [{ label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard }],
    },
    {
      label: "Learning",
      items: [
        { label: "Courses", href: "/student/courses", icon: BookOpen },
        { label: "Exams", href: "/student/exams", icon: ReceiptText },
        { label: "Timetable", href: "/student/timetable", icon: CalendarClock },
      ],
    },
    {
      label: "Records",
      items: [
        { label: "Attendance", href: "/student/attendance", icon: ScanLine },
        { label: "Payments", href: "/student/payments", icon: Wallet },
        { label: "Profile", href: "/student/profile", icon: UserRound },
      ],
    },
  ],
  teacher: [
    {
      label: "Overview",
      items: [{ label: "Dashboard", href: "/teacher/dashboard", icon: LayoutDashboard }],
    },
    {
      label: "Classroom",
      items: [
        { label: "Students", href: "/teacher/students", icon: Users },
        { label: "Attendance", href: "/teacher/attendance", icon: ScanLine },
        { label: "Exams", href: "/teacher/exams", icon: ReceiptText },
        { label: "Timetable", href: "/teacher/timetable", icon: CalendarClock },
        { label: "Profile", href: "/teacher/profile", icon: UserRound },
      ],
    },
  ],
};

export function DashboardShell({
  role,
  title,
  subtitle,
  children,
}: {
  role: keyof typeof roleNavigation;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navigation = useMemo(() => roleNavigation[role], [role]);

  useEffect(() => setMounted(true), []);

  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function renderNavItem(item: NavItem, compact = false) {
    const Icon = item.icon;

    return (
      <Link
        key={item.href}
        href={item.href}
        className={cn(
          "group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-300",
          isActive(item.href)
            ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-[0_12px_28px_rgba(37,99,235,0.22)]"
            : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950",
          compact && "justify-center px-3",
        )}
      >
        <Icon className={cn("h-4.5 w-4.5 shrink-0", isActive(item.href) ? "text-white" : "text-slate-400 group-hover:text-blue-600")} />
        {!compact ? <span>{item.label}</span> : <span className="sr-only">{item.label}</span>}
      </Link>
    );
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] overflow-x-hidden bg-transparent">
      <div className="page-shell py-4 sm:py-6">
        <div className={cn("grid min-h-[calc(100vh-6rem)] gap-6 lg:items-start", sidebarCollapsed ? "lg:grid-cols-[96px_minmax(0,1fr)]" : "lg:grid-cols-[284px_minmax(0,1fr)]")}>
          <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] lg:block">
            <Card className="flex h-full flex-col overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-5">
                <div className={cn("flex items-center gap-3", sidebarCollapsed && "justify-center") }>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-cyan-500 to-sky-400 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(37,99,235,0.22)]">
                    TF
                  </div>
                  {!sidebarCollapsed ? (
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{brand.name}</p>
                      <p className="text-xs text-slate-500">{subtitle}</p>
                    </div>
                  ) : null}
                </div>
                <Button variant="ghost" size="sm" className="h-9 w-9 p-0" onClick={() => setSidebarCollapsed((value) => !value)}>
                  {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                </Button>
              </div>

              <div className="px-4 py-4">
                <div className={cn("rounded-[1.5rem] border border-slate-200/80 bg-slate-50 p-4", sidebarCollapsed && "px-3") }>
                  <div className={cn("flex items-center gap-3", sidebarCollapsed && "justify-center") }>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 text-white shadow-sm">
                      {roleLabel.slice(0, 1)}
                    </div>
                    {!sidebarCollapsed ? (
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-semibold text-slate-950">{roleLabel} workspace</p>
                          <Badge variant="secondary">{role}</Badge>
                        </div>
                        <p className="text-xs text-slate-500">Connected securely to the ERP backend</p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4 pr-2">
                {navigation.map((section) => (
                  <div key={section.label} className="space-y-2">
                    {!sidebarCollapsed ? <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">{section.label}</p> : null}
                    <div className="space-y-1.5">
                      {section.items.map((item) => renderNavItem(item, sidebarCollapsed))}
                    </div>
                  </div>
                ))}
              </nav>

              <div className="space-y-3 border-t border-slate-200/80 p-4">
                {!sidebarCollapsed ? <Badge variant="success" className="w-fit">Connected to backend</Badge> : null}
                <Button
                  variant="outline"
                  className={cn("w-full", sidebarCollapsed && "justify-center px-0")}
                  icon={<LogOut className="h-4 w-4" />}
                  onClick={async () => {
                    try {
                      await logout();
                    } catch {
                      // Swallow logout API errors and clear the local session anyway.
                    } finally {
                      clearAuthSession();
                      dispatch(clearAuthState());
                      dispatch(clearUserState());
                      router.replace("/login");
                    }
                  }}
                >
                  {!sidebarCollapsed ? "Sign out" : null}
                </Button>
              </div>
            </Card>
          </aside>

          <div className="min-w-0 space-y-6">
            <header className="sticky top-4 z-30 rounded-[1.75rem] border border-slate-200/80 bg-white/88 px-4 py-4 shadow-[0_18px_54px_rgba(15,23,42,0.06)] backdrop-blur-2xl sm:px-5 lg:px-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setMobileOpen((value) => !value)}>
                    <Menu className="h-4 w-4" />
                  </Button>
                  <div className="min-w-0">
                    <p className="panel-title">{title}</p>
                    <h1 className="truncate text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">{subtitle}</h1>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-2 text-sm text-slate-500 lg:flex">
                    <Search className="h-4 w-4 text-slate-400" />
                    <span>Search workspace</span>
                  </div>
                  <Badge variant="secondary" className="hidden sm:inline-flex">{role}</Badge>
                  <Button variant="ghost" size="sm">
                    <BellRing className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                    {mounted ? theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" /> : <Settings2 className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </header>

            <AnimatePresence>
              {mobileOpen ? (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 16 }}
                  className="light-surface rounded-[1.75rem] p-4 lg:hidden"
                >
                  <div className="space-y-4">
                    {navigation.map((section) => (
                      <div key={section.label} className="space-y-2">
                        <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">{section.label}</p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {section.items.map((item) => renderNavItem(item))}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <main className="min-w-0 space-y-6 pb-10">{children}</main>
          </div>
        </div>
      </div>
    </div>
  );
}