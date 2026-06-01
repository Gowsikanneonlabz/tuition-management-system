"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { SimpleTable } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";

type TimetableRecord = { _id: string; day?: string; className?: string; time?: string };

export default function TeacherTimetablePage() {
  const [timetable, setTimetable] = useState<TimetableRecord[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get<{ data: TimetableRecord[] }>("/teacher/dashboard/timetable");
        if (active) {
          setTimetable(data.data);
        }
      } catch {
        if (active) {
          setTimetable([]);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <h1 className="text-2xl font-semibold text-slate-950">Teaching timetable</h1>
        {timetable.length ? <SimpleTable headers={["Day", "Class", "Time"]} rows={timetable.map((slot) => [slot.day || "Day", slot.className || "Class", slot.time || "--"])} /> : <EmptyState title="No timetable records" description="The backend has not returned any teacher timetable documents yet." />}
      </CardContent>
    </Card>
  );
}