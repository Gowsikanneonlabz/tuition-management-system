import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function StudentAttendancePage() {
  return (
    <div className="section-shell">
      <Card>
        <CardContent className="space-y-4 p-6 sm:p-8">
          <div>
            <p className="panel-title">Attendance</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Track your presence this term</h1>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["Overall", "92%"],
              ["On time", "88%"],
              ["At risk", "2 classes"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6 sm:p-8">
          {[
            ["Mathematics", 93],
            ["English", 89],
            ["ICT", 96],
            ["Science", 84],
          ].map(([label, value]) => (
            <div key={label as string} className="space-y-2 rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-4">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>{label as string}</span>
                <span>{value as number}%</span>
              </div>
              <Progress value={value as number} />
            </div>
          ))}
          <Badge variant="success" className="w-fit">Great attendance</Badge>
        </CardContent>
      </Card>
    </div>
  );
}