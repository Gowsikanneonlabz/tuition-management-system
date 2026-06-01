import { api } from "@/lib/axios";

export async function loadDashboardSummary(role: "admin" | "student" | "teacher") {
  await api.get(`/dashboard/${role}`).catch(() => undefined);

  return {
    role,
    updatedAt: new Date().toISOString(),
  };
}
