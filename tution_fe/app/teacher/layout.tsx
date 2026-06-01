import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function TeacherLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell role="teacher" title="Teacher dashboard" subtitle="Classes, marks, and classroom oversight">
      {children}
    </DashboardShell>
  );
}