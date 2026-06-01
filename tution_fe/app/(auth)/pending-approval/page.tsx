import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function PendingApprovalPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const params = await searchParams;

  return (
    <Card className="border-slate-200 bg-white/90">
      <CardContent className="space-y-6 p-8 text-center">
        <Badge variant="warning" className="mx-auto w-fit">Pending approval</Badge>
        <h1 className="text-3xl font-semibold text-slate-950">Your account is under review.</h1>
        <p className="mx-auto max-w-xl text-sm leading-7 text-slate-600">
          Student accounts are created in a pending state and become active after an administrator approves them. You will be able to sign in once approved.
        </p>
        {params.email ? <p className="text-sm text-slate-500">We received the request for <span className="font-semibold text-slate-950">{params.email}</span>.</p> : null}
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline">
            <Link href="/login">Back to login</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/contact">Contact admissions</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}