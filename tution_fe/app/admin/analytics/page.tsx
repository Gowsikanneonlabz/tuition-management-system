import { OverviewChart } from "@/components/charts/overview-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { chartSeries } from "@/lib/constants";

const studentTrend = chartSeries.map((point, index) => ({ ...point, revenue: 110 + index * 24, attendance: 86 + index }));
const attendanceTrend = chartSeries.map((point, index) => ({ ...point, revenue: 84 + index * 2, attendance: 82 + index * 2 }));
const paymentTrend = chartSeries.map((point, index) => ({ ...point, revenue: 120 + index * 32, attendance: 72 + index * 4 }));

export default function AdminAnalyticsPage() {
  return (
    <div className="section-shell">
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-end lg:justify-between lg:p-8">
          <div className="space-y-3">
            <Badge variant="secondary" className="w-fit">Analytics center</Badge>
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Track student, attendance, and payment growth without losing the signal.</h1>
              <p className="max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                The analytics workspace uses responsive charts, tighter KPI cards, and clear hierarchy so the data feels like a commercial ERP product.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              ["Retention", "96%"],
              ["Conversion", "68%"],
              ["Engagement", "89%"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-3">
        <OverviewChart data={studentTrend} title="Students trend" primaryLabel="Enrollments" secondaryLabel="Approvals" />
        <OverviewChart data={attendanceTrend} title="Attendance trend" primaryLabel="Present" secondaryLabel="Review rate" />
        <OverviewChart data={paymentTrend} title="Payments trend" primaryLabel="Collected" secondaryLabel="Pending" />
      </div>

      <Card>
        <CardContent className="grid gap-4 md:grid-cols-3 p-6 sm:p-8">
          {[
            ["Monthly revenue", "LKR 2.48M", "Live trend"],
            ["Students at risk", "24", "Needs review"],
            ["On-time payments", "91%", "Healthy"],
          ].map(([label, value, detail]) => (
            <div key={label} className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">{label}</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{value}</p>
              <p className="mt-2 text-sm text-slate-600">{detail}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}