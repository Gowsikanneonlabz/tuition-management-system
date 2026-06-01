import type { StudentQrProfile } from "@/types/contracts";

export function encodeBase64Url(value: string) {
  if (typeof window === "undefined") {
    return Buffer.from(value, "utf8").toString("base64url");
  }

  return btoa(unescape(encodeURIComponent(value)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");

  if (typeof window === "undefined") {
    return Buffer.from(padded, "base64").toString("utf8");
  }

  return decodeURIComponent(escape(atob(padded)));
}

export function createStudentQrPayload(profile: StudentQrProfile) {
  return {
    studentId: profile.studentId,
    fullName: profile.fullName,
    profilePhotoUrl: profile.profilePhotoUrl ?? null,
    registeredSubjects: profile.registeredSubjects,
    courseName: profile.courseName,
    feeStatus: profile.feeStatus,
    attendanceRate: profile.attendanceRate,
    instituteName: profile.instituteName,
    registrationNumber: profile.registrationNumber,
    academicYear: profile.academicYear,
    isActive: profile.isActive,
  };
}

export function serializeStudentQrPayload(profile: StudentQrProfile) {
  return encodeBase64Url(JSON.stringify(createStudentQrPayload(profile)));
}

export function deserializeStudentQrPayload(payload: string) {
  return JSON.parse(decodeBase64Url(payload)) as ReturnType<typeof createStudentQrPayload>;
}

export function buildStudentVerificationUrl(profile: StudentQrProfile) {
  const payload = serializeStudentQrPayload(profile);
  const token = profile.qrToken || profile.studentId;
  const path = `/qr/verify/${token}?data=${payload}`;
  
  if (typeof window !== "undefined") {
    return `${window.location.origin}${path}`;
  }
  
  return path;
}