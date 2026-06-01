import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  detail,
  icon,
  className,
}: {
  label: string;
  value: string;
  detail: string;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("relative min-h-[148px] overflow-hidden", className)}>
      <CardContent className="flex h-full flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">{label}</p>
            <h3 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{value}</h3>
          </div>
          {icon ? <div className="rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 to-white p-3 text-blue-600 shadow-sm">{icon}</div> : null}
        </div>
        <p className="text-sm leading-6 text-slate-600">{detail}</p>
      </CardContent>
    </Card>
  );
}