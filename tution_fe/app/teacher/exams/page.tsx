import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function TeacherExamsPage() {
  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <h1 className="text-2xl font-semibold text-slate-950">Exam mark entry</h1>
        <div className="grid gap-4 md:grid-cols-3">
          {["Mathematics", "English", "ICT"].map((subject) => (
            <div key={subject} className="space-y-2 rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm text-slate-600">{subject}</p>
              <Input placeholder="Enter marks" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}