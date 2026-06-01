"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { SimpleTable } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";

type TimetableRecord = { _id: string; day?: string; subject?: string; time?: string };

export default function StudentTimetablePage() {
  const [timetable, setTimetable] = useState<TimetableRecord[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get<{ data: { timetable: TimetableRecord[] } }>("/student/dashboard");
        if (active) {
          setTimetable(data.data.timetable);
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
        <h1 className="text-2xl font-semibold text-slate-950">Weekly timetable</h1>
        {timetable.length ? <SimpleTable headers={["Day", "Subject", "Time"]} rows={timetable.map((slot) => [slot.day || "Day", slot.subject || "Subject", slot.time || "--"])} /> : <EmptyState title="No timetable records" description="The backend has not returned any timetable documents yet." />}
      </CardContent>
    </Card>
  );
}