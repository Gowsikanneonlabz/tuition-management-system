import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminProfilePage() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-6 p-6 md:flex-row md:items-start">
        <Avatar className="h-20 w-20 text-xl">A</Avatar>
        <div className="space-y-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-950">Campus Admin</h1>
            <p className="text-sm text-slate-600">admin@tutionfe.edu</p>
          </div>
          <Badge variant="success">Administrator</Badge>
          <p className="max-w-2xl text-sm leading-7 text-slate-600">
            This profile page is ready for backend connection, permission controls, and audit information.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}