"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";

type AttendanceRecord = { _id: string; className?: string; present?: number; status?: string };

export default function AdminAttendancePage() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get<{ success: boolean; data: AttendanceRecord[] }>("/attendance");
        if (active) {
          setAttendance(Array.isArray(data.data) ? data.data : []);
        }
      } catch (error) {
        console.error("Failed to load attendance:", error);
        if (active) {
          setAttendance([]);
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
          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-blue-600" />
            <div>
              <p className="panel-title">Attendance monitoring</p>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Track attendance patterns across all live classes.</h1>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["Sessions", String(Array.isArray(attendance) ? attendance.length : 0)],
              ["Healthy", `${Array.isArray(attendance) ? attendance.filter((item) => Number(item.present ?? 0) >= 90).length : 0}`],
              ["Review", `${Array.isArray(attendance) ? attendance.filter((item) => Number(item.present ?? 0) < 80).length : 0}`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{value}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {attendance.length ? attendance.map((item) => (
              <div key={item._id} className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-5">
                <p className="text-sm font-medium text-slate-700">{item.className || "Class"}</p>
                <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
                  <span>{Number(item.present ?? 0)}% present</span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="mt-3"><Progress value={Number(item.present ?? 0)} /></div>
              </div>
            )) : <EmptyState title="No attendance records" description="The backend has not returned any attendance documents yet." />}
          </div>
          <Badge variant="success" className="w-fit">Attendance healthy</Badge>
        </CardContent>
      </Card>
    </div>
  );
}