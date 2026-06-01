"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AlertCircle, BookOpen, CalendarDays, ChartNoAxesColumn, Clock3, CreditCard, QrCode, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/shared/stat-card";
import { OverviewChart } from "@/components/charts/overview-chart";
import { Progress } from "@/components/ui/progress";
import { SimpleTable } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { StudentQrCard } from "@/components/identity/student-qr-card";
import { api } from "@/lib/axios";
import type { StudentQrProfile } from "@/types/contracts";

type StudentDashboardResponse = {
  profile: {
    student: {
      _id: string;
      studentId?: string;
      enrollmentNo?: string;
      fullName?: string;
      email?: string;
      phoneNumber?: string;
      modules?: string[];
      paymentStatus?: Record<string, string>;
      attendanceStatus?: Record<string, string>;
      verificationStatus?: string;
      accountStatus?: string;
      batch?: string;
      status?: string;
      approvalStatus?: string;
      qr?: { verificationUrl?: string; imageUrl?: string; token?: string; payload?: Record<string, any>; active?: boolean; generatedAt?: string; updatedAt?: string } | null;
      metadata?: Record<string, any>;
    };
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
  };
  attendance: { total: number; records: Array<Record<string, unknown>> };
  payments: { rows: Array<Record<string, unknown>>; summary: { paid: number; total: number } };
  exams: Array<Record<string, unknown>>;
  timetable: Array<Record<string, unknown>>;
  announcements: Array<Record<string, unknown>>;
  qr: { verificationUrl?: string; payload?: Record<string, unknown> } | null;
};

const fallbackTrend = [
  { month: "Jan", revenue: 120, attendance: 88 },
  { month: "Feb", revenue: 148, attendance: 90 },
  { month: "Mar", revenue: 180, attendance: 91 },
  { month: "Apr", revenue: 196, attendance: 92 },
  { month: "May", revenue: 232, attendance: 93 },
  { month: "Jun", revenue: 250, attendance: 94 },
];

function toQrProfile(data: StudentDashboardResponse | null): StudentQrProfile | null {
  if (!data) {
    return null;
  }

  const student = data.profile.student;
  const user = data.profile.user;
  const payload = data.qr?.payload ?? student.qr?.payload ?? {};
  const subjects = student.modules?.length ? student.modules : Array.isArray(payload.modules) ? payload.modules : Array.isArray(payload.subjects) ? payload.subjects : [];
  const paymentStatus = student.paymentStatus || (payload.paymentDetails as Record<string, string> | undefined) || {};
  const attendanceStatus = student.attendanceStatus || (payload.attendanceDetails as Record<string, string> | undefined) || {};
  const approvalStatus = String(student.approvalStatus || "pending").toLowerCase();

  return {
    studentId: student.studentId || student.enrollmentNo || student._id,
    fullName: student.fullName || `${user.firstName} ${user.lastName}`.trim() || user.email,
    email: student.email || user.email,
    phoneNumber: student.phoneNumber || "",
    modules: subjects.map((subject: unknown) => String(subject)),
    paymentStatus,
    attendanceStatus,
    approvalStatus: student.approvalStatus || "pending",
    verificationStatus: student.verificationStatus || "pending",
    accountStatus: student.accountStatus || "inactive",
    registrationDate: String(student.metadata?.createdAt || ""),
    qrToken: student.qr?.token,
    qrImageUrl: student.qr?.imageUrl,
    verificationUrl: student.qr?.verificationUrl,
    generatedAt: student.qr?.generatedAt,
    updatedAt: student.qr?.updatedAt,
    qrActive: Boolean(student.qr?.active),
    profilePhotoUrl: (payload.photo as string) || "",
    registeredSubjects: subjects.length ? subjects.map((subject: unknown) => String(subject)) : ["General"],
    courseName: String(payload.courseName || student.batch || "Student"),
    feeStatus: (payload.feeStatus as StudentQrProfile["feeStatus"]) || "pending",
    attendanceRate: Number((payload.attendance as { rate?: number } | undefined)?.rate ?? 0),
    instituteName: String(payload.instituteName || "Tuition Management System"),
    registrationNumber: String(payload.registrationNumber || student.enrollmentNo || student._id),
    academicYear: String(payload.academicYear || new Date().getFullYear()),
    isActive: approvalStatus === "approved" || approvalStatus === "verified",
  };
}

export default function StudentDashboardPage() {
  const [dashboard, setDashboard] = useState<StudentDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get<{ data: StudentDashboardResponse }>("/student/dashboard");
        if (active) {
          setDashboard(data.data);
        }
      } catch {
        if (active) {
          setDashboard(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const qrProfile = useMemo(() => toQrProfile(dashboard), [dashboard]);
  const timetableRows = dashboard?.timetable?.length
    ? dashboard.timetable.map((entry) => [String(entry.day || entry.day_of_week || "Day"), String(entry.subject || entry.courseName || "Subject"), String(entry.start_time || entry.time || "--")])
    : [];
  const examRows = dashboard?.exams?.length
    ? dashboard.exams.map((entry) => [String(entry.subject || "Subject"), String(entry.marks || "--"), String(entry.grade || "--")])
    : [];

  const snapshot = [
    { label: "Attendance", value: `${dashboard?.attendance?.total ?? 0}`, detail: "Live from backend" },
    { label: "Payments", value: `${dashboard?.payments?.rows?.length ?? 0}`, detail: `Paid ${dashboard?.payments?.summary?.paid ?? 0} of ${dashboard?.payments?.summary?.total ?? 0}` },
    { label: "Exams", value: `${dashboard?.exams?.length ?? 0}`, detail: "Results available" },
    { label: "Announcements", value: `${dashboard?.announcements?.length ?? 0}`, detail: "Latest updates" },
  ];

  if (loading) {
    return <EmptyState title="Loading dashboard" description="Fetching your live student dashboard from the backend." />;
  }

  if (!dashboard || !qrProfile) {
    return <EmptyState title="No student profile found" description="Approve the student account and ensure the backend has a student record before the dashboard can render live data." />;
  }

  return (
    <div className="section-shell">
      <Card>
        <CardContent className="flex flex-col gap-6 p-6 lg:flex-row lg:items-end lg:justify-between lg:p-8">
          <div className="space-y-3">
            <Badge variant="secondary" className="w-fit">Student workspace</Badge>
            <div className="space-y-2">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Track learning, fees, and identity from one polished dashboard.</h2>
              <p className="max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                Your profile, QR identity card, attendance trends, and payment status are organized into a clean SaaS workspace for faster self-service.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline" icon={<QrCode className="h-4 w-4" />}>
              <Link href="/student/id-card">Open ID card</Link>
            </Button>
            <Button asChild icon={<ShieldCheck className="h-4 w-4" />}>
              <Link href={`/qr/verify/${qrProfile.qrToken || qrProfile.studentId}`}>Verify public record</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {snapshot.map((item, index) => (
          <StatCard
            key={item.label}
            label={item.label}
            value={item.value}
            detail={item.detail}
            icon={index === 0 ? <CalendarDays className="h-5 w-5" /> : index === 1 ? <CreditCard className="h-5 w-5" /> : index === 2 ? <BookOpen className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <StudentQrCard profile={qrProfile} />
        <Card>
          <CardContent className="space-y-5 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="panel-title">Profile</p>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Student identity summary</h2>
              </div>
              <Badge variant="success">Verified</Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-4">
                <UserRound className="h-5 w-5 text-blue-600" />
                <p className="mt-3 text-sm text-slate-500">Student ID</p>
                <p className="text-lg font-semibold tracking-tight text-slate-950">{qrProfile.studentId}</p>
              </div>
              <div className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-4">
                <Clock3 className="h-5 w-5 text-blue-600" />
                <p className="mt-3 text-sm text-slate-500">Approval</p>
                <p className="text-lg font-semibold tracking-tight text-slate-950">{qrProfile.isActive ? "Active" : "Pending"}</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-4">
                <p className="text-sm text-slate-500">Profile</p>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">{dashboard.profile.user.firstName} {dashboard.profile.user.lastName}</h3>
                <p className="mt-1 text-sm text-slate-600">{dashboard.profile.user.email}</p>
              </div>
              <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-4">
                <p className="text-sm text-slate-500">Course</p>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">{qrProfile.courseName}</h3>
                <p className="mt-1 text-sm text-slate-600">Academic year {qrProfile.academicYear}</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button asChild variant="outline" icon={<QrCode className="h-4 w-4" />}>
                <Link href="/student/id-card">Open digital ID card</Link>
              </Button>
              <Button asChild variant="secondary" icon={<ShieldCheck className="h-4 w-4" />}>
                <Link href={`/qr/verify/${qrProfile.qrToken || qrProfile.studentId}`}>Verify public QR record</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <OverviewChart data={fallbackTrend} title="Attendance and performance trend" />
        <Card>
          <CardContent className="space-y-4 p-6 sm:p-8">
            <div>
              <p className="panel-title">Learning progress</p>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Course completion</h2>
            </div>
            {dashboard?.profile?.student?.metadata?.progress ? (
              Object.entries(dashboard.profile.student.metadata.progress as Record<string, number>).map(([label, value]) => (
                <div key={label} className="space-y-2 rounded-[1.25rem] border border-slate-200/80 bg-slate-50/80 p-4">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>{label}</span>
                    <span>{value}%</span>
                  </div>
                  <Progress value={value} />
                </div>
              ))
            ) : (
              <div className="space-y-3 rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-4">
                <p className="text-sm text-slate-600">No progress data has been recorded yet.</p>
                <Progress value={0} />
              </div>
            )}
            <Badge variant="success">Live backend session</Badge>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardContent className="space-y-4 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="panel-title">Schedule</p>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Upcoming timetable</h2>
              </div>
              <Badge variant="secondary">{timetableRows.length} sessions</Badge>
            </div>
            {timetableRows.length ? <SimpleTable headers={["Day", "Subject", "Time"]} rows={timetableRows} /> : <EmptyState title="No timetable entries" description="The backend has no timetable data for this student yet." />}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="panel-title">Assessment</p>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Exam results</h2>
              </div>
              <Badge variant="secondary">{examRows.length} records</Badge>
            </div>
            {examRows.length ? <SimpleTable headers={["Subject", "Marks", "Grade"]} rows={examRows} /> : <EmptyState title="No exam results" description="The backend has not returned any exam records for this student yet." />}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardContent className="space-y-4 p-6 sm:p-8">
            <div>
              <p className="panel-title">Notifications</p>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Recent activity</h2>
            </div>
            <div className="space-y-3">
              {(dashboard?.announcements || []).length ? dashboard.announcements.slice(0, 4).map((announcement, index) => (
                <div key={`${String(announcement._id || index)}`} className="flex items-start gap-3 rounded-[1.25rem] border border-slate-200/80 bg-slate-50/80 p-4">
                  <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
                    <AlertCircle className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-950">{String(announcement.title || announcement.subject || "Update")}</p>
                    <p className="text-sm text-slate-600">{String(announcement.message || announcement.description || "New student notification")}</p>
                  </div>
                </div>
              )) : <EmptyState title="No announcements yet" description="The backend has not returned any announcements for this student yet." />}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 p-6 sm:p-8">
            <div>
              <p className="panel-title">Summary</p>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Payment and attendance insight</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-4">
                <p className="text-sm text-slate-500">Attendance rate</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{dashboard.attendance.total ?? 0}%</p>
                <Progress value={dashboard.attendance.total ?? 0} className="mt-4" />
              </div>
              <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-4">
                <p className="text-sm text-slate-500">Payments cleared</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{dashboard.payments.summary.paid}</p>
                <p className="mt-2 text-sm text-slate-600">Of {dashboard.payments.summary.total} total invoices</p>
              </div>
            </div>
            <div className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-4">
              <p className="text-sm text-slate-500">Module count</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{qrProfile.registeredSubjects.length}</p>
              <p className="mt-2 text-sm text-slate-600">Active modules tied to your QR identity card.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
