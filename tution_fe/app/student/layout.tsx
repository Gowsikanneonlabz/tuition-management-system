import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell role="student" title="Student dashboard" subtitle="Learning progress and personal workspace">
      {children}
    </DashboardShell>
  );
}