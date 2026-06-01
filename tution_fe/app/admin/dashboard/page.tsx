"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowUpRight, BellRing, CalendarDays, CheckCircle2, Clock3, Users, Wallet, QrCode, ScanLine, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/shared/stat-card";
import { OverviewChart } from "@/components/charts/overview-chart";
import { SimpleTable } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";

type DashboardCounts = {
  students: number;
  approvedStudents: number;
  pendingStudents: number;
  teachers: number;
  courses: number;
  payments: number;
  attendance: number;
};

type ResourceList = { data: Array<Record<string, unknown>> };

const defaultTrend = [
  { month: "Jan", revenue: 120, attendance: 88 },
  { month: "Feb", revenue: 148, attendance: 90 },
  { month: "Mar", revenue: 180, attendance: 91 },
  { month: "Apr", revenue: 196, attendance: 92 },
  { month: "May", revenue: 232, attendance: 93 },
  { month: "Jun", revenue: 250, attendance: 94 },
];

export default function AdminDashboardPage() {
  const [counts, setCounts] = useState<DashboardCounts>({
    students: 0,
    approvedStudents: 0,
    pendingStudents: 0,
    teachers: 0,
    courses: 0,
    payments: 0,
    attendance: 0,
  });
  const [students, setStudents] = useState<Array<Record<string, unknown>>>([]);
  const [teachers, setTeachers] = useState<Array<Record<string, unknown>>>([]);
  const [courses, setCourses] = useState<Array<Record<string, unknown>>>([]);
  const [payments, setPayments] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const requests = await Promise.allSettled([
          api.get("/students"),
          api.get("/admin/teachers"),
          api.get("/admin/courses"),
          api.get("/admin/payments"),
          api.get("/admin/attendance_records"),
        ]);

        if (!active) {
          return;
        }

        const [students, teachers, courses, paymentsResult, attendance] = requests;
        const studentRows = students.status === "fulfilled" && Array.isArray(students.value.data?.data) ? students.value.data.data : [];
        const teacherRows = teachers.status === "fulfilled" && Array.isArray(teachers.value.data?.data) ? teachers.value.data.data : [];
        const courseRows = courses.status === "fulfilled" && Array.isArray(courses.value.data?.data) ? courses.value.data.data : [];
        const paymentRows = paymentsResult.status === "fulfilled" && Array.isArray(paymentsResult.value.data?.data) ? paymentsResult.value.data.data : [];
        const approvedStudents = studentRows.filter((student: any) => {
          const status = String(student.approvalStatus || student.status || "").toLowerCase();
          return status.includes("approved") || status.includes("verified");
        }).length;
        const pendingStudents = Math.max(studentRows.length - approvedStudents, 0);

        setCounts({
          students: studentRows.length,
          approvedStudents,
          pendingStudents,
          teachers: teacherRows.length,
          courses: courseRows.length,
          payments: paymentRows.length,
          attendance: attendance.status === "fulfilled" && Array.isArray(attendance.value.data?.data) ? attendance.value.data.data.length : 0,
        });
        setStudents(studentRows);
        setTeachers(teacherRows);
        setCourses(courseRows);
        setPayments(paymentRows);
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
        if (active) {
          setCounts({
            students: 0,
            approvedStudents: 0,
            pendingStudents: 0,
            teachers: 0,
            courses: 0,
            payments: 0,
            attendance: 0,
          });
          setStudents([]);
          setTeachers([]);
          setCourses([]);
          setPayments([]);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const dashboardMetrics = useMemo(() => [
    { label: "Total students", value: String(counts.students), detail: `${counts.approvedStudents} approved`, icon: Users },
    { label: "Approved students", value: String(counts.approvedStudents), detail: "Ready for access", icon: CheckCircle2 },
    { label: "Pending students", value: String(counts.pendingStudents), detail: "Awaiting review", icon: Clock3 },
    { label: "Teachers", value: String(counts.teachers), detail: "Active faculty", icon: CalendarDays },
    { label: "Courses", value: String(counts.courses), detail: "Published modules", icon: ShieldCheck },
    { label: "Payments", value: String(counts.payments), detail: "Invoices tracked", icon: Wallet },
  ], [counts]);

  const paymentRows = payments.map((row) => [String(row.invoiceNo || row.invoice || row._id || "Invoice"), String(row.studentName || row.student || "Student"), String(row.amount || "0"), String(row.status || "Pending")]);
  const activityFeed = [
    { label: "New student registrations", value: counts.pendingStudents, detail: "Requires approval", tone: "warning" as const },
    { label: "Approved accounts", value: counts.approvedStudents, detail: "Ready for QR access", tone: "success" as const },
    { label: "Active teachers", value: counts.teachers, detail: "Assigned to classes", tone: "default" as const },
  ];

  return (
    <div className="section-shell">
      <Card>
        <CardContent className="flex flex-col gap-6 p-6 lg:flex-row lg:items-end lg:justify-between lg:p-8">
          <div className="space-y-3">
            <Badge variant="secondary" className="w-fit">Admin command center</Badge>
            <div className="space-y-2">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Manage operations, approvals, and revenue from one premium dashboard.</h2>
              <p className="max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                Monitor student approvals, course growth, payments, and attendance with a clean ERP layout built for fast decisions.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline" icon={<ScanLine className="h-4 w-4" />}>
              <Link href="/admin/qr-scanner">Open QR scanner</Link>
            </Button>
            <Button asChild icon={<ArrowUpRight className="h-4 w-4" />}>
              <Link href="/admin/analytics">View analytics</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {dashboardMetrics.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} detail={stat.detail} icon={<stat.icon className="h-5 w-5" />} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <OverviewChart data={defaultTrend} title="Revenue and attendance trend" />
        <Card>
          <CardContent className="space-y-5 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="panel-title">Activity overview</p>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Recent activity</h2>
              </div>
              <Badge variant="success">Live backend</Badge>
            </div>
            <div className="space-y-3">
              {activityFeed.map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded-[1.5rem] border border-slate-200/80 bg-slate-50/80 p-4">
                  <div>
                    <p className="text-sm font-medium text-slate-950">{item.label}</p>
                    <p className="text-sm text-slate-600">{item.detail}</p>
                  </div>
                  <Badge variant={item.tone}>{String(item.value)}</Badge>
                </div>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-4">
                <BellRing className="h-5 w-5 text-blue-600" />
                <p className="mt-3 text-sm text-slate-500">Notifications</p>
                <p className="text-2xl font-semibold tracking-tight text-slate-950">{Math.max(counts.students + counts.teachers, 0)}</p>
              </div>
              <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-4">
                <Wallet className="h-5 w-5 text-blue-600" />
                <p className="mt-3 text-sm text-slate-500">Pending dues</p>
                <p className="text-2xl font-semibold tracking-tight text-slate-950">{counts.payments}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardContent className="space-y-4 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="panel-title">Access control</p>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-950">QR management hub</h2>
              </div>
              <Badge variant="secondary">Secure</Badge>
            </div>
            <p className="text-sm leading-7 text-slate-600">
              Approved students receive a backend-generated digital ID card. Admins can verify, print, and audit each QR record without leaving the ERP.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button asChild className="w-full" icon={<ScanLine className="h-4 w-4" />}>
                <Link href="/admin/qr-scanner">Open QR scanner</Link>
              </Button>
              <Button asChild variant="outline" className="w-full" icon={<QrCode className="h-4 w-4" />}>
                <Link href="/student/id-card">Open student QR card</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="panel-title">Invoices</p>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Recent payments</h2>
              </div>
              <Badge variant="secondary">{paymentRows.length} items</Badge>
            </div>
            {paymentRows.length ? <SimpleTable headers={["Invoice", "Student", "Amount", "Status"]} rows={paymentRows} /> : <EmptyState title="No invoices found" description="The backend has not returned payment documents yet." />}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}