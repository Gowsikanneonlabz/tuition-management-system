"use client";

import { useParams, useSearchParams } from "next/navigation";
import { PageHero } from "@/components/shared/page-hero";
import { QrVerificationWorkspace } from "@/components/identity/qr-verification-workspace";

export default function PublicQrVerificationPage() {
  const params = useParams<{ token: string }>();
  const searchParams = useSearchParams();

  return (
    <main className="space-y-10 py-10">
      <PageHero
        eyebrow="QR verification"
        title="Public student identity verification"
        description="This verification route validates student QR records and surfaces the live profile, attendance, and fee state."
      />

      <section className="page-shell">
        <QrVerificationWorkspace
          token={params.token}
          encodedData={searchParams.get("data") ?? undefined}
          title="Verified student record"
          description="Scanned QR data resolves to a public verification view with the student's core academic identity."
        />
      </section>
    </main>
  );
}