import type { ReactNode } from "react";
import { AuthShell } from "@/components/layout/auth-shell";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthShell title="Authentication" description="Access role-aware tuition dashboards, secure workflows, and future backend integration points.">
      {children}
    </AuthShell>
  );
}