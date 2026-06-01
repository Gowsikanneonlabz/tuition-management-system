"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, LoaderCircle, ScanLine, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { buildStudentVerificationUrl } from "@/lib/qr";
import { recordQrAttendance, verifyStudentQr } from "@/services/qr.service";
import { cn } from "@/lib/utils";
import type { StudentQrProfile, QrVerificationRecord } from "@/types/contracts";

function normalizeProfile(profile: Partial<StudentQrProfile>) {
  const modules = profile.modules ?? profile.registeredSubjects ?? [];
  return {
    studentId: profile.studentId ?? "",
    fullName: profile.fullName ?? profile.studentName ?? "Student",
    studentName: profile.studentName ?? profile.fullName ?? "Student",
    email: profile.email,
    phoneNumber: profile.phoneNumber,
    profilePhotoUrl: profile.profilePhotoUrl ?? "",
    registeredSubjects: modules,
    modules,
    paymentStatus: profile.paymentStatus ?? {},
    attendanceStatus: profile.attendanceStatus ?? {},
    approvalStatus: profile.approvalStatus ?? "pending",
    verificationStatus: profile.verificationStatus ?? "pending",
    accountStatus: profile.accountStatus ?? "inactive",
    registrationDate: profile.registrationDate,
    qrToken: profile.qrToken,
    qrImageUrl: profile.qrImageUrl,
    verificationUrl: profile.verificationUrl,
    generatedAt: profile.generatedAt,
    updatedAt: profile.updatedAt,
    qrActive: profile.qrActive,
    courseName: profile.courseName ?? "Academic program",
    feeStatus: profile.feeStatus ?? "pending",
    attendanceRate: Number(profile.attendanceRate ?? 0),
    instituteName: profile.instituteName ?? "TutionFe Academy",
    registrationNumber: profile.registrationNumber ?? profile.studentId ?? "",
    academicYear: profile.academicYear ?? new Date().getFullYear().toString(),
    isActive: Boolean(profile.isActive ?? true),
  };
}

function statusBadgeVariant(status: string) {
  const normalized = status.toLowerCase();
  if (["paid", "present", "approved", "verified", "active", "excused"].includes(normalized)) return "success";
  if (["not paid", "unpaid", "absent", "rejected", "inactive"].includes(normalized)) return "destructive";
  return "warning";
}

export function QrVerificationWorkspace({
  token,
  encodedData,
  title,
  description,
}: {
  token: string;
  encodedData?: string;
  title: string;
  description: string;
}) {
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [record, setRecord] = useState<QrVerificationRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeProfile = record?.profile;

  const verificationLink = useMemo(() => {
    if (!activeProfile) {
      return "";
    }

    return buildStudentVerificationUrl(activeProfile);
  }, [activeProfile]);

  async function resolveVerification(value: string) {
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const parsedUrl = value.startsWith("http") ? new URL(value) : null;
      const token = parsedUrl?.pathname.split("/").filter(Boolean).at(-1) ?? value;
      const response = await verifyStudentQr(token);
      setRecord({ ...response, verified: response.valid ?? response.verified ?? true, profile: normalizeProfile(response.profile), source: "qr" });
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to verify the QR payload. Try again or use the backend verification endpoint.");
      setRecord(null);
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      setLoading(true);
      try {
        if (encodedData) {
          await resolveVerification(encodedData);
          return;
        }

        const response = await verifyStudentQr(token).catch(() => null);
        if (!active) {
          return;
        }

        if (response) {
          const profile = normalizeProfile(response.profile);
          setRecord({ ...response, verified: response.valid ?? response.verified ?? true, scannedAt: response.scannedAt || new Date().toISOString(), profile, source: "qr" });
          return;
        }

        setRecord({
          verified: true,
          scannedAt: new Date().toISOString(),
          profile: normalizeProfile({
            studentId: token,
            fullName: "Student record unavailable",
            registeredSubjects: [],
            courseName: "A/L Science Stream",
            feeStatus: "pending",
            attendanceRate: 92,
            instituteName: "TutionFe Academy",
            registrationNumber: `REG-${token.substring(0, 8)}`,
            academicYear: new Date().getFullYear().toString(),
            isActive: false,
          }),
          source: "manual",
        });
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [encodedData, token]);

  async function markAttendance() {
    if (!record?.profile) {
      return;
    }

    setSubmitting(true);
    try {
      await recordQrAttendance({
        studentId: record.profile.studentId,
        courseId: record.profile.courseName,
        markedBy: "qr-scanner",
        date: new Date().toISOString(),
        source: "qr",
      });
      setRecord((current) =>
        current
          ? {
              ...current,
              scannedAt: new Date().toISOString(),
            }
          : current,
      );
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
      <Card>
        <CardContent className="space-y-5 p-6">
          <div className="space-y-2">
            <Badge variant="secondary" className="w-fit border-sky-200 bg-sky-50 text-blue-700">
              <Sparkles className="mr-2 h-3.5 w-3.5" />
              QR verification workspace
            </Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{title}</h1>
            <p className="text-sm leading-7 text-slate-600">{description}</p>
          </div>

          <div className="space-y-3 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-medium text-slate-700">Paste scanned QR data or a verification URL</p>
            <Textarea rows={5} placeholder="Paste decoded QR JSON or the verification link" value={inputValue} onChange={(event) => setInputValue(event.target.value)} />
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => resolveVerification(inputValue)} icon={submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}>
                Verify QR
              </Button>
              <Button variant="outline" onClick={markAttendance} icon={<CheckCircle2 className="h-4 w-4" />}>
                Mark attendance
              </Button>
            </div>
            {errorMessage ? <p className="text-sm text-rose-600">{errorMessage}</p> : null}
          </div>

          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-slate-700">Token ID</p>
                <p className="text-sm text-slate-500 max-w-[200px] truncate">{token}</p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Verification</p>
                <p className={cn("mt-2 text-sm font-semibold", record?.verified ? "text-emerald-700" : "text-slate-600")}>{record?.verified ? "Verified" : "Pending"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Source</p>
                <p className="mt-2 text-sm font-semibold text-slate-950">{record?.source ?? "manual"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Scanned at</p>
                <p className="mt-2 text-sm font-semibold text-slate-950">{record ? new Date(record.scannedAt).toLocaleString() : "--"}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {loading ? (
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="h-4 w-40 animate-pulse rounded-full bg-slate-200" />
                <div className="h-64 animate-pulse rounded-[1.75rem] bg-slate-100" />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="h-24 animate-pulse rounded-[1.5rem] bg-slate-100" />
                  <div className="h-24 animate-pulse rounded-[1.5rem] bg-slate-100" />
                </div>
              </div>
            </CardContent>
          </Card>
        ) : record?.profile ? (
          <Card>
            <CardContent className="space-y-6 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Verification result</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-950">{record.profile.fullName}</h2>
                  <p className="text-sm text-slate-600">{record.profile.registrationNumber}</p>
                </div>
                <div className="flex flex-col gap-2 items-end">
                  <Badge variant={record.profile.isActive ? "success" : "warning"}>{record.profile.isActive ? "Active Account" : "Inactive Account"}</Badge>
                  <Badge variant={statusBadgeVariant(record.profile.approvalStatus || "")}>Approval: {record.profile.approvalStatus || "pending"}</Badge>
                  <Badge variant={statusBadgeVariant(record.profile.verificationStatus || "")}>Verification: {record.profile.verificationStatus || "pending"}</Badge>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm text-slate-500">Contact Details</p>
                  <div className="mt-3 space-y-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Email</p>
                      <p className="text-sm font-medium text-slate-900 break-all">{record.profile.email || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Phone</p>
                      <p className="text-sm font-medium text-slate-900">{record.profile.phoneNumber || "N/A"}</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm text-slate-500">Identity Details</p>
                  <div className="mt-3 space-y-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Student ID</p>
                      <p className="text-sm font-medium text-slate-900">{record.profile.studentId || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Enrolled Course</p>
                      <p className="text-sm font-medium text-slate-900">{record.profile.courseName || "N/A"}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm text-slate-500">Attendance</p>
                  <div className="mt-3 space-y-2">
                    {Object.entries(record.profile.attendanceStatus || {}).map(([module, status]) => (
                      <div key={module} className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2">
                        <span className="text-sm font-medium text-slate-700">{module}</span>
                        <Badge variant={statusBadgeVariant(status)}>{status}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm text-slate-500">Payment status</p>
                  <div className="mt-3 space-y-2">
                    {Object.entries(record.profile.paymentStatus || {}).map(([module, status]) => (
                      <div key={module} className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2">
                        <span className="text-sm font-medium text-slate-700">{module}</span>
                        <Badge variant={statusBadgeVariant(status)}>{status}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50">
                <p className="text-sm text-slate-500">Enrolled subjects</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {record.profile.registeredSubjects.map((subject) => (
                    <Badge key={subject} variant="secondary">
                      {subject}
                    </Badge>
                  ))}
                </div>
              </div>

              {verificationLink ? (
                <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm text-slate-500">Verification link</p>
                  <p className="mt-2 break-all text-sm text-slate-700">{verificationLink}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
