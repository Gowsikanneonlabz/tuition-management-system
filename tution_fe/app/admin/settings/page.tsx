import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminSettingsPage() {
  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <div>
          <p className="text-sm text-slate-500">Settings</p>
          <h1 className="text-2xl font-semibold text-slate-950">System preferences and permissions</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            ["Notification rules", "Email and SMS alerts"],
            ["Security policy", "Two-step login ready"],
            ["Academic calendar", "Term and exam windows"],
            ["Theme defaults", "Dark mode first"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">{value}</p>
            </div>
          ))}
        </div>
        <Badge variant="secondary">Prepared for backend controls</Badge>
      </CardContent>
    </Card>
  );
}