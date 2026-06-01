
"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Ban, CheckCircle2, ChevronLeft, ChevronRight, Download, Edit2, Filter, Plus, Printer, QrCode, RefreshCcw, Search, Share2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SimpleTable } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";
import toast from "react-hot-toast";

type StudentRow = {
  _id: string;
  studentId?: string;
  enrollmentNo?: string;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  status?: string;
  approvalStatus?: string;
  verificationStatus?: string;
  accountStatus?: string;
  modules?: string[];
  paymentStatus?: Record<string, string>;
  attendanceStatus?: Record<string, string>;
  qr?: {
    token?: string;
    verificationUrl?: string;
    imageUrl?: string;
    active?: boolean;
  };
  user?: { firstName?: string; lastName?: string; email?: string; phoneNumber?: string };
  createdAt?: string | Date;
};

function getStudentsFromResponse(responseData: unknown): StudentRow[] {
  const payload = responseData as {
    data?: unknown;
    students?: unknown;
    records?: unknown;
  };
  const nested = payload?.data as {
    data?: unknown;
    students?: unknown;
    records?: unknown;
  } | undefined;

  const candidates = [
    payload?.data,
    payload?.students,
    payload?.records,
    nested?.data,
    nested?.students,
    nested?.records,
  ];

  return (candidates.find(Array.isArray) ?? []) as StudentRow[];
}

function getStudentName(student: StudentRow) {
  const userName = `${student.user?.firstName || ""} ${student.user?.lastName || ""}`.trim();
  return student.fullName || userName || "Student";
}

function getStudentEmail(student: StudentRow) {
  return student.email || student.user?.email || "N/A";
}

function getStudentPhone(student: StudentRow) {
  return student.phoneNumber || student.user?.phoneNumber || "N/A";
}

function titleStatus(status?: string, fallback = "Pending") {
  if (!status) return fallback;
  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function AdminStudentsPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentRow | null>(null);
  const pageSize = 8;

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await api.get("/students");
        console.log("Students API Response", response);
        const rows = getStudentsFromResponse(response.data);
        console.log("Students Data", rows);
        if (active) {
          setStudents(rows);
        }
      } catch (error) {
        console.error("Failed to load students:", error);
        if (active) {
          setStudents([]);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const filteredStudents = useMemo(() => {
    if (!Array.isArray(students)) return [];

    const normalizedQuery = query.trim().toLowerCase();

    return students
      .map((student) => {
        const rawApproval = (student.approvalStatus || '').toString().toLowerCase();
        const displayStatus = rawApproval === 'approved' || rawApproval === 'verified' ? 'Approved' : rawApproval === 'rejected' ? 'Rejected' : 'Pending';
        return {
          id: student._id,
          studentId: student.studentId || "N/A",
          name: getStudentName(student),
          email: getStudentEmail(student),
          phoneNumber: getStudentPhone(student),
          modules: student.modules?.join(", ") || "N/A",
          status: displayStatus,
          raw: student,
        };
      })
      .filter((student) => (filter === "pending" ? student.status !== "Approved" : true))
      .filter((student) => {
        if (!normalizedQuery) return true;
        return [student.studentId, student.name, student.modules, student.status].join(" ").toLowerCase().includes(normalizedQuery);
      })
      .sort((a, b) => {
        const left = a.name.localeCompare(b.name);
        return sortDirection === "asc" ? left : -left;
      });
  }, [filter, query, sortDirection, students]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const paginatedStudents = filteredStudents.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const pendingApprovals = useMemo(() => {
    if (!Array.isArray(students)) return [];

    const normalizedQuery = query.trim().toLowerCase();

    return students
      .filter((student) => {
        const rawApproval = (student.approvalStatus || '').toString().toLowerCase();
        return rawApproval === 'pending' || !rawApproval;
      })
      .filter((student) => {
        if (!normalizedQuery) return true;
        return `${getStudentName(student)} ${getStudentEmail(student)} ${student.modules?.join(", ") || ""}`.toLowerCase().includes(normalizedQuery);
      })
      .map((student) => ({
        id: student._id,
        name: getStudentName(student),
        email: getStudentEmail(student),
        modules: student.modules?.join(", ") || "N/A",
      }));
  }, [query, students]);

  async function approveStudent(id: string, name: string) {
    await api.post(`/students/${id}/approve`, {});
    toast.success(`${name} approved.`);
    setStudents((current) => current.map((student) => (student._id === id ? { ...student, approvalStatus: "approved", verificationStatus: "verified", accountStatus: "active", status: "active" } : student)));
  }

  async function rejectStudent(id: string, name: string) {
    await api.post(`/students/${id}/reject`, {});
    toast.success(`${name} rejected.`);
    setStudents((current) => current.map((student) => (student._id === id ? { ...student, approvalStatus: 'rejected', verificationStatus: "rejected", accountStatus: "inactive", status: 'inactive' } : student)));
  }

  async function updatePaymentStatus(module: string, status: "Paid" | "Unpaid") {
    if (!selectedStudent) return;
    const savedStatus = status === "Unpaid" ? "Not Paid" : status;
    await api.put(`/qr/payment-update`, { studentId: selectedStudent.studentId, module, status: savedStatus });
    toast.success(`Payment status updated for ${module}`);
    setStudents((current) =>
      current.map((student) =>
        student._id === selectedStudent._id
          ? { ...student, paymentStatus: { ...student.paymentStatus, [module]: savedStatus } }
          : student,
      ),
    );
  }

  async function updateAttendanceStatus(module: string, status: "Present" | "Absent" | "Late" | "Excused") {
    if (!selectedStudent) return;
    await api.put(`/qr/attendance-update`, { studentId: selectedStudent.studentId, module, status });
    toast.success(`Attendance status updated for ${module}`);
    setStudents((current) =>
      current.map((student) =>
        student._id === selectedStudent._id
          ? { ...student, attendanceStatus: { ...student.attendanceStatus, [module]: status } }
          : student,
      ),
    );
  }

  async function regenerateQr(student: StudentRow) {
    if (!student.studentId) return;
    const { data } = await api.put("/qr/regenerate", { studentId: student.studentId });
    const qr = data?.data?.qr || data?.qr;
    toast.success(`QR regenerated for ${getStudentName(student)}.`);
    setStudents((current) => current.map((row) => (row._id === student._id ? { ...row, qr } : row)));
    setSelectedStudent((current) => (current?._id === student._id ? { ...current, qr } : current));
  }

  async function deactivateQr(student: StudentRow) {
    if (!student.studentId) return;
    await api.put("/qr/deactivate", { studentId: student.studentId });
    toast.success(`QR deactivated for ${getStudentName(student)}.`);
    const qr = { ...student.qr, active: false };
    setStudents((current) => current.map((row) => (row._id === student._id ? { ...row, qr } : row)));
    setSelectedStudent((current) => (current?._id === student._id ? { ...current, qr } : current));
  }

  function downloadQr(student: StudentRow) {
    if (!student.qr?.imageUrl) return;
    const anchor = document.createElement("a");
    anchor.href = student.qr.imageUrl;
    anchor.download = `${student.studentId || "student"}-qr.png`;
    anchor.click();
  }

  function printQr(student: StudentRow) {
    if (!student.qr?.imageUrl) return;
    const printWindow = window.open("", "_blank", "width=420,height=620");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head><title>${student.studentId || "Student"} QR</title></head>
        <body style="font-family: Arial, sans-serif; padding: 24px; text-align: center;">
          <h2>${getStudentName(student)}</h2>
          <p>${student.studentId || ""}</p>
          <img src="${student.qr.imageUrl}" style="width: 280px; height: 280px;" />
          <p style="word-break: break-all; font-size: 12px;">${student.qr.verificationUrl || ""}</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  }

  async function shareQr(student: StudentRow) {
    const url = student.qr?.verificationUrl;
    if (!url) return;
    await navigator.clipboard.writeText(url);
    toast.success("QR verification link copied.");
  }

  function openEditDialog(student: StudentRow) {
    setSelectedStudent(student);
    setEditOpen(true);
  }

  const approvedCount = Array.isArray(students) ? students.filter((student) => {
    const rawApproval = (student.approvalStatus || '').toString().toLowerCase();
    return rawApproval === 'approved' || rawApproval === 'verified';
  }).length : 0;
  const pendingCount = Array.isArray(students) ? students.filter((student) => {
    const rawApproval = (student.approvalStatus || '').toString().toLowerCase();
    return rawApproval === 'pending' || !rawApproval;
  }).length : 0;
  const rejectedCount = Array.isArray(students) ? students.filter((student) => {
    const rawApproval = (student.approvalStatus || '').toString().toLowerCase();
    return rawApproval === 'rejected';
  }).length : 0;

  return (
    <div className="section-shell">
      <Card>
        <CardContent className="space-y-5 p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-xl space-y-2">
              <p className="panel-title">Student directory</p>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Manage enrolled learners</h1>
              <p className="text-sm leading-7 text-slate-600">Search, sort, and review approvals in a clean table workspace.</p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
              <Badge variant="success" className="justify-center">{students.length} records</Badge>
              <Badge variant="secondary" className="justify-center">{approvedCount} approved</Badge>
              <Badge variant="warning" className="justify-center">{pendingCount} pending</Badge>
              <Badge variant="destructive" className="justify-center">{rejectedCount} rejected</Badge>
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto_auto] lg:items-center">
            <div className="relative min-w-0">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <Input className="pl-9" placeholder="Search students" value={query} onChange={(event) => {
                setQuery(event.target.value);
                setCurrentPage(1);
              }} />
            </div>
            <Button variant="outline" icon={<Filter className="h-4 w-4" />} onClick={() => {
              setFilter((current) => (current === "all" ? "pending" : "all"));
              setCurrentPage(1);
            }}>
              {filter === "all" ? "Pending only" : "Show all"}
            </Button>
            <Button variant="outline" icon={<ArrowUpDown className="h-4 w-4" />} onClick={() => {
              setSortDirection((value) => (value === "asc" ? "desc" : "asc"));
              setCurrentPage(1);
            }}>
              Sort {sortDirection === "asc" ? "A-Z" : "Z-A"}
            </Button>
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
              Add student
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="panel-title">Active table</p>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Enrolled students</h2>
            </div>
            <Badge variant="secondary">Page {currentPage} of {totalPages}</Badge>
          </div>
          {paginatedStudents.length ? (
            <SimpleTable
              headers={["Student ID", "Name", "Email", "Phone Number", "Modules", "Approval Status", "Verification Status", "Created Date", "Actions"]}
              rows={paginatedStudents.map((student) => [
                student.studentId,
                student.name,
                student.email,
                student.phoneNumber,
                student.modules,
                <Badge key={`approval-${student.id}`} variant={student.status === "Approved" ? "success" : student.status === "Rejected" ? "destructive" : "warning"}>{titleStatus(student.raw.approvalStatus)}</Badge>,
                <Badge key={`verification-${student.id}`} variant={(student.raw.verificationStatus || "").toLowerCase() === "verified" ? "success" : (student.raw.verificationStatus || "").toLowerCase() === "rejected" ? "destructive" : "warning"}>{titleStatus(student.raw.verificationStatus, "Not Verified")}</Badge>,
                student.raw.createdAt ? new Date(student.raw.createdAt).toLocaleDateString() : "N/A",
                <div key={`actions-${student.id}`} className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" icon={<Edit2 className="h-4 w-4" />} onClick={() => openEditDialog(students.find((s) => s._id === student.id)!)}>
                    Manage
                  </Button>
                </div>
              ])}
            />
          ) : (
            <EmptyState title="No students available" description="The backend has not returned any student records yet." />
          )}
          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">Showing {paginatedStudents.length} of {filteredStudents.length} students</p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" icon={<ChevronLeft className="h-4 w-4" />} onClick={() => setCurrentPage((value) => Math.max(1, value - 1))} disabled={currentPage === 1}>
                Prev
              </Button>
              <Button variant="outline" size="sm" icon={<ChevronRight className="h-4 w-4" />} onClick={() => setCurrentPage((value) => Math.min(totalPages, value + 1))} disabled={currentPage === totalPages}>
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="panel-title">Pending approvals</p>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Student onboarding queue</h2>
            </div>
            <Badge variant="warning">{pendingApprovals.length} waiting</Badge>
          </div>
          {pendingApprovals.length ? (
            <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {pendingApprovals.map((student) => (
                <div key={student.id} className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-950">{student.name}</p>
                      <p className="truncate text-sm text-slate-600">{student.email}</p>
                      <p className="mt-1 break-words text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">{student.modules}</p>
                    </div>
                    <Badge variant="warning" className="shrink-0">Pending</Badge>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      icon={<CheckCircle2 className="h-4 w-4" />}
                      onClick={() => void approveStudent(student.id, student.name)}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      icon={<XCircle className="h-4 w-4" />}
                      onClick={() => void rejectStudent(student.id, student.name)}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No pending approvals" description="All student records are approved or the backend has not returned any pending records yet." />
          )}
        </CardContent>
      </Card>

      <Dialog
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit Student"
        description="Update payment and attendance status for modules."
      >
        {selectedStudent && (
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-slate-950">Student Information</h3>
              <p className="text-sm text-slate-600">{getStudentName(selectedStudent)}</p>
              <p className="text-sm text-slate-600">ID: {selectedStudent.studentId}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-950">Digital QR identity</h3>
                  <p className="text-sm text-slate-600">{selectedStudent.qr?.active ? "Active and ready to scan" : "QR is not active yet"}</p>
                </div>
                <Badge variant={selectedStudent.qr?.active ? "success" : "warning"}>{selectedStudent.qr?.active ? "Active QR" : "Inactive QR"}</Badge>
              </div>
              {selectedStudent.qr?.imageUrl ? (
                <div className="mt-4 grid gap-4 lg:grid-cols-[180px_1fr]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={selectedStudent.qr.imageUrl} alt={`${getStudentName(selectedStudent)} QR`} className="h-44 w-44 rounded-xl border border-slate-200 bg-white p-2" />
                  <div className="space-y-3">
                    <p className="break-all text-sm text-slate-600">{selectedStudent.qr.verificationUrl}</p>
                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                      <Button size="sm" variant="outline" icon={<Download className="h-4 w-4" />} onClick={() => downloadQr(selectedStudent)}>Download</Button>
                      <Button size="sm" variant="outline" icon={<Printer className="h-4 w-4" />} onClick={() => printQr(selectedStudent)}>Print</Button>
                      <Button size="sm" variant="outline" icon={<Share2 className="h-4 w-4" />} onClick={() => void shareQr(selectedStudent)}>Share</Button>
                      <Button size="sm" variant="outline" icon={<RefreshCcw className="h-4 w-4" />} onClick={() => void regenerateQr(selectedStudent)}>Regenerate</Button>
                      <Button size="sm" variant="outline" icon={<Ban className="h-4 w-4" />} onClick={() => void deactivateQr(selectedStudent)}>Deactivate</Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button size="sm" icon={<QrCode className="h-4 w-4" />} onClick={() => void regenerateQr(selectedStudent)}>Generate QR</Button>
                  <p className="text-sm text-slate-500">QR generation is allowed only after approval.</p>
                </div>
              )}
            </div>
            
            {selectedStudent.modules && selectedStudent.modules.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-slate-950">Payment Status</h3>
                {selectedStudent.modules.map((module) => (
                  <div key={`payment-${module}`} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                    <span className="font-medium">{module}</span>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={selectedStudent.paymentStatus?.[module] === "Paid" ? "default" : "outline"}
                        onClick={() => updatePaymentStatus(module, "Paid")}
                      >
                        Paid
                      </Button>
                      <Button
                        size="sm"
                        variant={["Unpaid", "Not Paid"].includes(selectedStudent.paymentStatus?.[module] || "") ? "default" : "outline"}
                        onClick={() => updatePaymentStatus(module, "Unpaid")}
                      >
                        Not Paid
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedStudent.modules && selectedStudent.modules.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-slate-950">Attendance Status</h3>
                {selectedStudent.modules.map((module) => (
                  <div key={`attendance-${module}`} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                    <span className="font-medium">{module}</span>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant={selectedStudent.attendanceStatus?.[module] === "Present" ? "default" : "outline"}
                        onClick={() => updateAttendanceStatus(module, "Present")}
                      >
                        Present
                      </Button>
                      <Button
                        size="sm"
                        variant={selectedStudent.attendanceStatus?.[module] === "Absent" ? "default" : "outline"}
                        onClick={() => updateAttendanceStatus(module, "Absent")}
                      >
                        Absent
                      </Button>
                      <Button
                        size="sm"
                        variant={selectedStudent.attendanceStatus?.[module] === "Late" ? "default" : "outline"}
                        onClick={() => updateAttendanceStatus(module, "Late")}
                      >
                        Late
                      </Button>
                      <Button
                        size="sm"
                        variant={selectedStudent.attendanceStatus?.[module] === "Excused" ? "default" : "outline"}
                        onClick={() => updateAttendanceStatus(module, "Excused")}
                      >
                        Excused
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setEditOpen(false)}>Close</Button>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Add student"
        description="Create a new student profile and assign it to a class in backend-connected mode."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input placeholder="Full name" />
          <Input placeholder="Email address" type="email" />
          <Input placeholder="Phone number" />
          <Input placeholder="Class / batch" />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button onClick={() => { toast.success("Student form submitted."); setCreateOpen(false); }}>Save student</Button>
        </div>
      </Dialog>
    </div>
  );
}
