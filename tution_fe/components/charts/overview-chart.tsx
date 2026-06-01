"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";

type Point = { month: string; revenue: number; attendance: number };

export function OverviewChart({
  data,
  title,
  primaryLabel = "Revenue",
  secondaryLabel = "Attendance",
}: {
  data: Point[];
  title: string;
  primaryLabel?: string;
  secondaryLabel?: string;
}) {
  return (
    <Card>
      <CardContent className="space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="panel-title">Analytics</p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">{title}</h3>
          </div>
          <div className="flex gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-blue-700">{primaryLabel}</span>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700">{secondaryLabel}</span>
          </div>
        </div>
        <div className="h-[320px] w-full overflow-hidden sm:h-[360px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(148,163,184,0.18)" strokeDasharray="4 10" vertical={false} />
              <XAxis dataKey="month" stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" tickLine={false} axisLine={false} width={36} />
              <Tooltip
                contentStyle={{
                  background: "rgba(255,255,255,0.96)",
                  border: "1px solid rgba(148,163,184,0.18)",
                  borderRadius: 20,
                  boxShadow: "0 24px 60px rgba(15,23,42,0.12)",
                }}
                labelStyle={{ color: "#0f172a", fontWeight: 600 }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#0284c7" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={3} />
              <Area type="monotone" dataKey="attendance" stroke="#16a34a" fillOpacity={1} fill="url(#colorAttendance)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
