import { api } from "@/lib/axios";
import type { AuthResponse, LoginPayload, StudentRegistrationPayload } from "@/types/auth";

const AUTH_BASE = "/auth";

type BackendAuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string | null;
  role: "admin" | "student" | "teacher";
};

type BackendAuthResponse = {
  user: BackendAuthUser;
};

function toFrontendUser(user: BackendAuthUser, status: AuthResponse["user"]["status"] = "approved"): AuthResponse["user"] {
  const name = `${user.firstName} ${user.lastName}`.trim() || user.email.split("@")[0] || "User";
  return {
    id: user.id,
    name,
    email: user.email,
    role: user.role,
    status,
  };
}

export async function login(payload: LoginPayload) {
  const { data } = await api.post<{ success: boolean; statusCode: number; message: string; data: BackendAuthResponse }>(`${AUTH_BASE}/login`, payload);
  return { user: toFrontendUser(data.data.user) } satisfies AuthResponse;
}

export async function registerStudent(payload: StudentRegistrationPayload) {
  const { data } = await api.post<{ success: boolean; statusCode: number; message: string; data: BackendAuthResponse }>(`${AUTH_BASE}/register`, payload);
  return { user: toFrontendUser(data.data.user, "pending_approval") } satisfies AuthResponse;
}

export async function refreshSession() {
  const { data } = await api.post<{ success: boolean; statusCode: number; message: string; data: BackendAuthResponse }>(`${AUTH_BASE}/refresh`, {});
  return { user: toFrontendUser(data.data.user) } satisfies AuthResponse;
}

export async function logout() {
  const { data } = await api.post<{ success: true; message: string }>(`${AUTH_BASE}/logout`, {});
  return data;
}

export async function getCurrentUser() {
  const { data } = await api.get<{ success: boolean; statusCode: number; message: string; data: BackendAuthUser }>(`${AUTH_BASE}/me`);
  return toFrontendUser(data.data);
}

export async function forgotPassword(email: string) {
  const { data } = await api.post<{ success: boolean; statusCode: number; message: string; data: { success: boolean; message: string; resetToken?: string } }>(`${AUTH_BASE}/forgot-password`, { email });
  return data.data;
}

export async function resetPassword(email: string, resetToken: string, newPassword: string) {
  const { data } = await api.post<{ success: boolean; statusCode: number; message: string; data: { success: boolean; message: string } }>(`${AUTH_BASE}/reset-password`, {
    email,
    resetToken,
    newPassword,
  });
  return data.data;
}