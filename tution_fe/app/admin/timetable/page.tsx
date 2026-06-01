"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { Input } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { SimpleTable } from "@/components/ui/table";
import { createTimetableSlot, getTimetable } from "@/services/timetable.service";
import type { TimetableSlot } from "@/types/contracts";
import toast from "react-hot-toast";

type DraftState = {
  day: string;
  startTime: string;
  endTime: string;
  className: string;
  courseId: string;
  teacherName: string;
  room: string;
};

const initialDraft: DraftState = {
  day: "Monday",
  startTime: "08:00",
  endTime: "09:30",
  className: "Grade 12 - Mathematics",
  courseId: "",
  teacherName: "",
  room: "Lab 3",
};

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function AdminTimetablePage() {
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeDay, setActiveDay] = useState(days[0]);
  const [draft, setDraft] = useState<DraftState>(initialDraft);

  useEffect(() => {
    let active = true;

    async function loadTimetable() {
      try {
        const response = await getTimetable({ page: 1, limit: 40, sortBy: "day", sortOrder: "asc" });
        if (active) {
          setSlots(response.data);
        }
      } catch {
        if (active) {
          setSlots([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadTimetable();

    return () => {
      active = false;
    };
  }, []);

  const daySlots = useMemo(() => slots.filter((slot) => slot.day === activeDay), [slots, activeDay]);

  async function handleCreate() {
    setSubmitting(true);
    try {
      const created = await createTimetableSlot(draft);
      setSlots((current) => [...current, created]);
      toast.success("Timetable slot saved.");
      setDialogOpen(false);
      setDraft(initialDraft);
    } catch (error) {
      toast.error("Failed to save timetable slot.");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingSkeleton rows={4} />;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm text-slate-500">Timetable management</p>
            <h1 className="text-2xl font-semibold text-slate-950">Weekly schedule grid</h1>
          </div>
          <Button onClick={() => setDialogOpen(true)}>Add slot</Button>
        </CardContent>
      </Card>

      <Tabs tabs={days.map((day) => ({ label: day, value: day }))} defaultTab={activeDay} onChange={setActiveDay} />

      {daySlots.length ? (
        <Card>
          <CardContent className="p-6">
            <SimpleTable
              headers={["Time", "Class", "Course", "Teacher", "Room"]}
              rows={daySlots.map((slot) => [
                `${slot.startTime} - ${slot.endTime}`,
                slot.className,
                slot.courseId,
                slot.teacherName,
                <Badge key={slot.id} variant="secondary">{slot.room}</Badge>,
              ])}
            />
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title={`No classes planned for ${activeDay}`}
          description="Create timetable slots to populate the weekly schedule grid and keep students, teachers, and admins aligned."
          actionLabel="Add slot"
          onAction={() => setDialogOpen(true)}
        />
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title="Add timetable slot" description="Create a schedule entry for a class, teacher, and room.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input placeholder="Day" value={draft.day} onChange={(event) => setDraft((current) => ({ ...current, day: event.target.value }))} />
          <Input placeholder="Class name" value={draft.className} onChange={(event) => setDraft((current) => ({ ...current, className: event.target.value }))} />
          <Input placeholder="Start time" value={draft.startTime} onChange={(event) => setDraft((current) => ({ ...current, startTime: event.target.value }))} />
          <Input placeholder="End time" value={draft.endTime} onChange={(event) => setDraft((current) => ({ ...current, endTime: event.target.value }))} />
          <Input placeholder="Course ID" value={draft.courseId} onChange={(event) => setDraft((current) => ({ ...current, courseId: event.target.value }))} />
          <Input placeholder="Teacher name" value={draft.teacherName} onChange={(event) => setDraft((current) => ({ ...current, teacherName: event.target.value }))} />
          <Input placeholder="Room" value={draft.room} onChange={(event) => setDraft((current) => ({ ...current, room: event.target.value }))} />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} icon={submitting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500/60 border-t-transparent" /> : null}>
            Save slot
          </Button>
        </div>
      </Dialog>
    </div>
  );
}