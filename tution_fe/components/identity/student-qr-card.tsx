"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Copy, Download, Printer, ShieldCheck, UserCircle2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { buildStudentVerificationUrl } from "@/lib/qr";
import { cn } from "@/lib/utils";
import type { StudentQrProfile } from "@/types/contracts";

function statusBadgeVariant(status: string) {
  const normalized = status.toLowerCase();
  if (["paid", "present", "verified", "approved", "active", "excused"].includes(normalized)) return "success";
  if (["not paid", "unpaid", "absent", "rejected", "inactive"].includes(normalized)) return "destructive";
  return "warning";
}

export function StudentQrCard({ profile, className }: { profile: StudentQrProfile; className?: string }) {
  const qrWrapRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const verificationUrl = useMemo(() => profile.verificationUrl || buildStudentVerificationUrl(profile), [profile]);

  async function handleCopy() {
    await navigator.clipboard.writeText(verificationUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function handlePrint() {
    window.print();
  }

  function handleDownload() {
    if (profile.qrImageUrl) {
      const anchor = document.createElement("a");
      anchor.href = profile.qrImageUrl;
      anchor.download = `${profile.studentId}-qr-card.png`;
      anchor.click();
      return;
    }

    const svg = qrWrapRef.current?.querySelector("svg");
    if (!svg) {
      return;
    }

    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${profile.studentId}-qr-card.svg`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-slate-200/90 bg-gradient-to-br from-slate-950 via-blue-950 to-cyan-900 p-6 text-white shadow-[0_24px_70px_rgba(15,23,42,0.18)] sm:p-8">
          <div className="absolute inset-0 opacity-20 erp-grid" />
          <div className="relative flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="space-y-4">
              <Badge variant="secondary" className="w-fit border-white/10 bg-white/10 text-white shadow-none">
                <ShieldCheck className="mr-2 h-3.5 w-3.5" />
                Digital student identity
              </Badge>
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-sky-100/80">{profile.instituteName}</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{profile.fullName}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
                  Registration {profile.registrationNumber} · Academic year {profile.academicYear}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 self-start rounded-[1.5rem] border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-white/10 text-white">
                <UserCircle2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-sky-100/80">Student ID</p>
                <p className="text-sm font-semibold text-white">{profile.studentId}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4 rounded-[2rem] border border-slate-200/90 bg-white p-5 shadow-[0_20px_50px_rgba(15,23,42,0.06)]">
            <div className="mx-auto w-fit rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
              <div ref={qrWrapRef} className="rounded-[1.25rem] bg-white p-3">
                {profile.qrImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.qrImageUrl} alt={`${profile.fullName} QR code`} className="h-[188px] w-[188px]" />
                ) : (
                  <QRCodeSVG value={verificationUrl} size={188} fgColor="#0f172a" bgColor="#FFFFFF" includeMargin />
                )}
              </div>
            </div>
            <div className="space-y-2 text-center">
              <Badge variant={profile.isActive ? "success" : "warning"} className="mx-auto w-fit">
                {profile.isActive ? "Verified" : "Verification pending"}
              </Badge>
              <p className="text-sm text-slate-600">Scan to verify identity, attendance, fee status, and module access.</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <Button variant="outline" size="sm" icon={<Copy className="h-4 w-4" />} onClick={handleCopy}>
                {copied ? "Copied" : "Copy link"}
              </Button>
              <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={handleDownload}>
                Download QR
              </Button>
              <Button size="sm" icon={<Printer className="h-4 w-4" />} onClick={handlePrint}>
                Print QR
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.75rem] border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-200/50">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">Course</p>
              <p className="mt-2 text-lg font-semibold tracking-tight text-slate-950">{profile.courseName}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(profile.modules?.length ? profile.modules : profile.registeredSubjects).map((subject) => (
                  <Badge key={subject} variant="secondary">
                    {subject}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-200/50">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">Contact</p>
              <div className="mt-3 space-y-2">
                <div>
                  <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Email</p>
                  <p className="text-sm font-medium text-slate-900 break-all">{profile.email || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Phone</p>
                  <p className="text-sm font-medium text-slate-900">{profile.phoneNumber || "N/A"}</p>
                </div>
              </div>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-200/50 sm:col-span-2">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">Identity status</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={statusBadgeVariant(profile.approvalStatus || "")}>{profile.approvalStatus || "pending"}</Badge>
                <Badge variant={statusBadgeVariant(profile.verificationStatus || "")}>{profile.verificationStatus || "pending"}</Badge>
              </div>
              <p className="mt-4 text-sm text-slate-600">Digital identity remains valid while the student account and QR are active.</p>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-200/50 sm:col-span-2">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">Payment status</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {Object.entries(profile.paymentStatus || {}).map(([module, status]) => (
                  <div key={module} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                    <span className="text-sm font-medium text-slate-700">{module}</span>
                    <Badge variant={statusBadgeVariant(status)}>{status}</Badge>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-200/50 sm:col-span-2">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">Attendance status</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {Object.entries(profile.attendanceStatus || {}).map(([module, status]) => (
                  <div key={module} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                    <span className="text-sm font-medium text-slate-700">{module}</span>
                    <Badge variant={statusBadgeVariant(status)}>{status}</Badge>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200/90 bg-slate-50 p-5 shadow-sm shadow-slate-200/40 sm:col-span-2">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">Verification URL</p>
              <p className="mt-2 break-all text-sm leading-6 text-slate-700">{verificationUrl}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" asChild>
                  <Link href={verificationUrl}>Open verification page</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
