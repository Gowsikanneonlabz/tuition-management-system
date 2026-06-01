import { Card, CardContent } from "@/components/ui/card";
import { SimpleTable } from "@/components/ui/table";
import { examRows } from "@/lib/constants";

export default function StudentExamsPage() {
  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <h1 className="text-2xl font-semibold text-slate-950">Exam results</h1>
        <SimpleTable headers={["Subject", "Marks", "Grade"]} rows={examRows.map((row) => [row.subject, row.marks, row.grade])} />
      </CardContent>
    </Card>
  );
}