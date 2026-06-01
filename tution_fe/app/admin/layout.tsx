import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell role="admin" title="Admin dashboard" subtitle="Operations, analytics, and control center">
      {children}
    </DashboardShell>
  );
}