"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";

type CourseRecord = { _id: string; title?: string; progress?: number; status?: string };

export default function StudentCoursesPage() {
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
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {courses.length ? courses.map((course) => (
        <Card key={course.title}>
          <CardContent className="space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-950">{course.title || "Course"}</h2>
              <Badge variant="secondary">{course.status || "Active"}</Badge>
            </div>
            <Progress value={Number(course.progress ?? 0)} />
            <p className="text-sm text-slate-600">{Number(course.progress ?? 0)}% completed</p>
          </CardContent>
        </Card>
      )) : <EmptyState title="No courses available" description="The backend has not returned any course documents yet." />}
    </div>
  );
}