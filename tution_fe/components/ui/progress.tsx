import { cn } from "@/lib/utils";

export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80", className)}>
      <div className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-sky-400 shadow-[0_6px_18px_rgba(37,99,235,0.22)]" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}
