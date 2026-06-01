"use client";

import { useEffect, useMemo, useState } from "react";
import { Award, BookOpen, CalendarDays, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/shared/stat-card";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";

type TeacherDashboardData = {
  timetable: Array<Record<string, unknown>>;
  students: Array<Record<string, unknown>>;
  reports: Array<{ session?: Record<string, unknown>; percent: number }>;
};

export default function TeacherDashboardPage() {
  const [data, setData] = useState<TeacherDashboardData | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [timetable, students, reports] = await Promise.all([
          api.get<{ data: Array<Record<string, unknown>> }>("/teacher/dashboard/timetable"),
          api.get<{ data: Array<Record<string, unknown>> }>("/teacher/dashboard/students"),
          api.get<{ data: Array<{ session?: Record<string, unknown>; percent: number }> }>("/teacher/dashboard/reports"),
        ]);

        if (active) {
          setData({ timetable: timetable.data.data, students: students.data.data, reports: reports.data.data });
        }
      } catch {
        if (active) {
          setData({ timetable: [], students: [], reports: [] });
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => [
    { label: "Classes this week", value: `${data?.timetable?.length ?? 0}` },
    { label: "Students assigned", value: `${data?.students?.length ?? 0}` },
    { label: "Reports ready", value: `${data?.reports?.length ?? 0}` },
    { label: "Attendance reviews", value: `${data?.reports?.reduce((sum, item) => sum + (item.percent ? 1 : 0), 0) ?? 0}` },
  ], [data]);

  if (!data) {
    return <EmptyState title="Loading teacher dashboard" description="Fetching the teacher workspace from the backend." />;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item, index) => (
          <StatCard
            key={item.label}
            label={item.label}
            value={item.value}
            detail={index === 0 ? "Live from backend" : "Updated today"}
            icon={index === 0 ? <BookOpen className="h-5 w-5" /> : index === 1 ? <Users className="h-5 w-5" /> : index === 2 ? <CalendarDays className="h-5 w-5" /> : <Award className="h-5 w-5" />}
          />
        ))}
      </div>

      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="text-xl font-semibold text-slate-950">Class readiness</h2>
          {data.timetable.length ? (
            data.timetable.map((entry, index) => (
              <div key={String(entry._id || index)} className="space-y-2">
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>{String(entry.className || entry.course_name || entry.subject || "Class")}</span>
                  <span>{String(entry.attendanceRate ?? entry.attendance_rate ?? 0)}%</span>
                </div>
                <Progress value={Number(entry.attendanceRate ?? entry.attendance_rate ?? 0)} />
              </div>
            ))
          ) : (
            <EmptyState title="No timetable assigned" description="The backend has not returned any timetable entries for this teacher yet." />
          )}
        </CardContent>
      </Card>
    </div>
  );
}