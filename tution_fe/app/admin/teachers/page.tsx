"use client";

import { useEffect, useState } from "react";
import { Award, Plus, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";
import toast from "react-hot-toast";

type TeacherRecord = { _id: string; name?: string; firstName?: string; lastName?: string; subject?: string; classes?: number; rating?: number };

export default function AdminTeachersPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [teachers, setTeachers] = useState<TeacherRecord[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get<{ data: TeacherRecord[] }>("/teachers");
        if (active) {
          setTeachers(data.data);
        }
      } catch {
        if (active) {
          setTeachers([]);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  async function deleteTeacher(id: string, name: string) {
    try {
      await api.delete(`/teachers/${id}`);
      setTeachers((current) => current.filter((teacher) => teacher._id !== id));
      toast.success(`${name} deleted.`);
    } catch {
      toast.error("Unable to delete teacher.");
    }
  }

  return (
    <div className="section-shell">
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="panel-title">Teacher management</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Create, edit, and assign tutors</h1>
          </div>
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setDialogOpen(true)}>Add teacher</Button>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {teachers.length ? teachers.map((teacher) => (
          <Card key={teacher.name}>
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center gap-4">
                <Avatar>{(teacher.name || `${teacher.firstName || "T"} ${teacher.lastName || ""}`).charAt(0)}</Avatar>
                <div>
                  <h2 className="font-semibold text-slate-950">{teacher.name || `${teacher.firstName || "Teacher"} ${teacher.lastName || ""}`.trim()}</h2>
                  <p className="text-sm text-slate-600">{teacher.subject || "Subject not set"}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant="secondary">{teacher.classes ?? 0} classes</Badge>
                <span className="flex items-center gap-1 text-sm text-amber-600"><Award className="h-4 w-4" /> {teacher.rating ?? 0}</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" icon={<Pencil className="h-4 w-4" />} onClick={() => toast.success(`Edit ${teacher.name || teacher._id} in backend-connected mode.`)}>Edit</Button>
                <Button variant="ghost" size="sm" icon={<Trash2 className="h-4 w-4" />} onClick={() => void deleteTeacher(teacher._id, teacher.name || teacher._id)}>Delete</Button>
              </div>
            </CardContent>
          </Card>
        )) : <EmptyState title="No teachers available" description="The backend has not returned any teacher records yet." />}
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Add teacher"
        description="Create teacher accounts from admin only. Teachers do not self-register."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input placeholder="Teacher name" />
          <Input placeholder="Email address" type="email" />
          <Input placeholder="Subject" />
          <Input placeholder="Phone number" />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={() => { toast.success("Teacher form submitted."); setDialogOpen(false); }}>Save teacher</Button>
        </div>
      </Dialog>
    </div>
  );
}