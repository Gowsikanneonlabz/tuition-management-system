"use client";

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";

type CourseRecord = { _id: string; title?: string; capacity?: number; occupied?: number };

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<CourseRecord[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get<{ data: CourseRecord[] }>("/courses");
        if (active) {
          setCourses(data.data);
        }
      } catch {
        if (active) {
          setCourses([]);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="grid gap-6 xl:grid-cols-3">
      {courses.length ? courses.map((course) => {
        const percentage = Math.round((Number(course.occupied ?? 0) / Math.max(Number(course.capacity ?? 1), 1)) * 100);
        return (
          <Card key={course._id}>
            <CardContent className="space-y-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-blue-600">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-950">{course.title || "Course"}</h2>
                <p className="text-sm text-slate-600">Capacity {Number(course.occupied ?? 0)}/{Number(course.capacity ?? 0)}</p>
              </div>
              <Progress value={percentage} />
              <Badge variant="secondary">{percentage}% filled</Badge>
            </CardContent>
          </Card>
        );
      }) : <EmptyState title="No courses available" description="The backend has not returned any course documents yet." />}
    </div>
  );
}