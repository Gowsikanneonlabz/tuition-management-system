import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SearchX } from "lucide-react";

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col items-start gap-5 p-6 sm:p-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-blue-600 shadow-sm">
          <SearchX className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-semibold tracking-tight text-slate-950">{title}</h3>
          <p className="max-w-2xl text-sm leading-7 text-slate-600">{description}</p>
        </div>
        {actionLabel ? (
          <Button variant="outline" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}