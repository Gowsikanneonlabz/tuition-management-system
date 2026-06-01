"use client";

import { useEffect, useState } from "react";
import { PageHero } from "@/components/shared/page-hero";
import { StudentQrCard } from "@/components/identity/student-qr-card";
import { EmptyState } from "@/components/shared/empty-state";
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
      status?: string;
      approvalStatus?: string;
      verificationStatus?: string;
      accountStatus?: string;
      createdAt?: string;
      qr?: { token?: string; imageUrl?: string; verificationUrl?: string; active?: boolean; generatedAt?: string; updatedAt?: string; payload?: Record<string, unknown> } | null;
    };
    user: { firstName: string; lastName: string; email: string };
  };
  qr: { payload?: Record<string, unknown> } | null;
};

export default function StudentIdCardPage() {
  const [profile, setProfile] = useState<StudentQrProfile | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get<{ data: StudentDashboardResponse }>("/student/dashboard");
        const student = data.data.profile.student;
        const user = data.data.profile.user;
        const payload = data.data.qr?.payload ?? student.qr?.payload ?? {};
        const subjects = student.modules?.length ? student.modules : Array.isArray(payload.modules) ? payload.modules.map((subject) => String(subject)) : Array.isArray(payload.subjects) ? payload.subjects.map((subject) => String(subject)) : ["General"];

        const nextProfile: StudentQrProfile = {
          studentId: student.studentId || student.enrollmentNo || student._id,
          fullName: student.fullName || `${user.firstName} ${user.lastName}`.trim() || user.email,
          email: student.email || user.email,
          phoneNumber: student.phoneNumber || "",
          modules: subjects,
          paymentStatus: student.paymentStatus || (payload.paymentDetails as Record<string, string> | undefined) || {},
          attendanceStatus: student.attendanceStatus || (payload.attendanceDetails as Record<string, string> | undefined) || {},
          approvalStatus: student.approvalStatus || "pending",
          verificationStatus: student.verificationStatus || "pending",
          accountStatus: student.accountStatus || "inactive",
          registrationDate: student.createdAt,
          qrToken: student.qr?.token,
          qrImageUrl: student.qr?.imageUrl,
          verificationUrl: student.qr?.verificationUrl,
          generatedAt: student.qr?.generatedAt,
          updatedAt: student.qr?.updatedAt,
          qrActive: Boolean(student.qr?.active),
          profilePhotoUrl: String(payload.photo || ""),
          registeredSubjects: subjects,
          courseName: String(payload.courseName || "Student"),
          feeStatus: (payload.feeStatus as StudentQrProfile["feeStatus"]) || "pending",
          attendanceRate: Number((payload.attendance as { rate?: number } | undefined)?.rate ?? 0),
          instituteName: String(payload.instituteName || "Tuition Management System"),
          registrationNumber: String(payload.registrationNumber || student.enrollmentNo || student._id),
          academicYear: String(payload.academicYear || new Date().getFullYear()),
          isActive: ["approved", "verified"].includes(String(student.approvalStatus || student.status || "").toLowerCase()),
        };

        if (active) {
          setProfile(nextProfile);
        }
      } catch {
        if (active) {
          setProfile(null);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="space-y-10 py-10">
      <PageHero
        eyebrow="Digital ID"
        title="Premium student identity card and QR verification"
        description="A printable QR identity card that is sourced from the backend student record and can be scanned by admins and teachers in real time."
      />

      <section className="page-shell">
        {profile ? <StudentQrCard profile={profile} /> : <EmptyState title="Student profile unavailable" description="Log in with an approved student account so the backend can return the QR profile." />}
      </section>
    </main>
  );
}
