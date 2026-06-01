import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "secondary" | "success" | "warning" | "destructive";

const badgeClasses: Record<BadgeVariant, string> = {
  default: "border border-sky-200/80 bg-sky-50 text-blue-700 shadow-sm shadow-sky-100/80",
  secondary: "border border-slate-200/80 bg-slate-100/90 text-slate-700 shadow-sm shadow-slate-100/80",
  success: "border border-emerald-200/80 bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-100/80",
  warning: "border border-amber-200/80 bg-amber-50 text-amber-800 shadow-sm shadow-amber-100/80",
  destructive: "border border-rose-200/80 bg-rose-50 text-rose-700 shadow-sm shadow-rose-100/80",
};

export function Badge({ className, variant = "default", ...props }: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]",
        badgeClasses[variant],
        className,
      )}
      {...props}
    />
  );
}