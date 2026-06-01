export type UserRole = "admin" | "student" | "teacher";
export type AccountStatus = "approved" | "pending_approval" | "rejected";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
}

export interface AuthResponse {
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface StudentRegistrationPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  modules: string;
}
