"use client";

import { PageHero } from "@/components/shared/page-hero";
import { QrVerificationWorkspace } from "@/components/identity/qr-verification-workspace";

export default function AdminQrScannerPage() {
  return (
    <main className="space-y-10 py-10">
      <PageHero
        eyebrow="QR scanner"
        title="Admin identity verification and QR attendance control"
        description="Paste a decoded QR payload or a student verification URL to validate student identity, confirm fees, and mark attendance instantly."
      />

      <section className="page-shell">
        <QrVerificationWorkspace
          token="STU-2026-0041"
          title="Admin QR scanner"
          description="Use this workspace to verify student identity cards and record attendance from the approval flow."
        />
      </section>
    </main>
  );
}