"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SimpleTable } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";

type ExamRecord = { _id: string; subject?: string; marks?: string | number; grade?: string };

export default function AdminExamsPage() {
  const [examRows, setExamRows] = useState<ExamRecord[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get<{ data: ExamRecord[] }>("/exams");
        if (active) {
          setExamRows(data.data);
        }
      } catch {
        if (active) {
          setExamRows([]);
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
      <CardContent className="space-y-5 p-6">
        <div>
          <p className="text-sm text-slate-500">Exams</p>
          <h1 className="text-2xl font-semibold text-slate-950">Result publishing and assessment tracking</h1>
        </div>
        {examRows.length ? (
          <SimpleTable headers={["Subject", "Marks", "Grade"]} rows={examRows.map((row) => [row.subject || "Subject", String(row.marks ?? "--"), <Badge key={row._id} variant="secondary">{row.grade || "--"}</Badge>])} />
        ) : (
          <EmptyState title="No exam records" description="The backend has not returned any exam documents yet." />
        )}
      </CardContent>
    </Card>
  );
}