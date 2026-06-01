"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SimpleTable } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";

type StudentRecord = { _id: string; studentId?: string; name?: string; attendance?: string; status?: string };

export default function TeacherStudentsPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [query, setQuery] = useState("");

  const filteredStudents = students.filter((student) => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return true;
    return [student.studentId, student.name, student.attendance, student.status].join(" ").toLowerCase().includes(normalizedQuery);
  });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get<{ data: StudentRecord[] }>("/teacher/dashboard/students");
        if (active) {
          setStudents(data.data);
        }
      } catch {
        if (active) {
          setStudents([]);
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
      <CardContent className="space-y-4 p-6 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="panel-title">Class roster</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Assigned students</h1>
          </div>
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input className="pl-9" placeholder="Search assigned students" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
        </div>
        {filteredStudents.length ? <SimpleTable headers={["ID", "Student", "Attendance", "Status"]} rows={filteredStudents.map((student) => [student.studentId || student._id, student.name || "Student", student.attendance || "0%", <Badge key={student._id} variant={student.status === "Approved" ? "success" : "warning"}>{student.status || "Pending"}</Badge>])} /> : <EmptyState title="No assigned students" description="The backend has not returned any teacher student records yet." />}
      </CardContent>
    </Card>
  );
}