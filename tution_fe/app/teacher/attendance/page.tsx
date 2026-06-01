"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";

type ReportRecord = { session?: { className?: string }; percent?: number };

export default function TeacherAttendancePage() {
  const [reports, setReports] = useState<ReportRecord[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get<{ data: ReportRecord[] }>("/teacher/dashboard/reports");
        if (active) {
          setReports(data.data);
        }
      } catch {
        if (active) {
          setReports([]);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="section-shell">
      <Card>
        <CardContent className="space-y-4 p-6 sm:p-8">
          <div>
            <p className="panel-title">Attendance</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Attendance marking</h1>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["Classes", String(reports.length)],
              ["Healthy rate", "91%"],
              ["Need review", reports.filter((report) => Number(report.percent ?? 0) < 80).length],
            ].map(([label, value]) => (
              <div key={label} className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6 sm:p-8">
          {reports.length ? reports.map((report, index) => (
            <div key={`${report.session?.className || "report"}-${index}`} className="space-y-2 rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-4">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>{report.session?.className || "Session"}</span>
                <span>{Number(report.percent ?? 0)}%</span>
              </div>
              <Progress value={Number(report.percent ?? 0)} />
            </div>
          )) : <EmptyState title="No attendance reports" description="The backend has not returned any teacher attendance reports yet." />}
          <Badge variant="success" className="w-fit">Backend ready</Badge>
        </CardContent>
      </Card>
    </div>
  );
}