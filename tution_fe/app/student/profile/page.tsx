import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function StudentProfilePage() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-6 p-6 md:flex-row md:items-center">
        <Avatar className="h-20 w-20 text-xl">S</Avatar>
        <div className="space-y-3">
          <h1 className="text-2xl font-semibold text-slate-950">Student User</h1>
          <p className="text-sm text-slate-600">student@tutionfe.edu</p>
          <Badge variant="success">Grade 12</Badge>
        </div>
      </CardContent>
    </Card>
  );
}