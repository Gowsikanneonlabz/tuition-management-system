import { api } from "@/lib/axios";
import type { ApiResponse } from "@/types/api";
import type { QrAttendancePayload, QrVerificationRecord, StudentQrProfile } from "@/types/contracts";

export async function getStudentQrProfile(studentId: string) {
  const { data } = await api.get<{ data: StudentQrProfile }>(`/qr/student/${studentId}`);
  return data.data;
}

export async function verifyStudentQr(token: string) {
  const { data } = await api.get<{ data: QrVerificationRecord }>(`/qr/verify/${token}`);
  return data.data;
}

export async function updateQrPaymentStatus(payload: { studentId: string; module: string; status: "Paid" | "Not Paid" }) {
  const { data } = await api.put<{ data: StudentQrProfile }>(`/qr/payment-update`, payload);
  return data.data;
}

export async function updateQrAttendanceStatus(payload: { studentId: string; module: string; status: "Present" | "Absent" | "Late" | "Excused" }) {
  const { data } = await api.put<{ data: StudentQrProfile }>(`/qr/attendance-update`, payload);
  return data.data;
}

export async function regenerateStudentQr(studentId: string) {
  const { data } = await api.put<{ data: { qr: unknown; student: unknown } }>(`/qr/regenerate`, { studentId });
  return data.data;
}

export async function recordQrAttendance(payload: QrAttendancePayload) {
  const { data } = await api.post<{ data: ApiResponse<{ success: true; message: string }> }>(`/qr/attendance`, payload);
  return data.data.data;
}
