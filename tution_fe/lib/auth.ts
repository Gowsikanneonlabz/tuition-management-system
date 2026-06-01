import type { AccountStatus, UserRole } from "@/types/auth";

export const AUTH_COOKIE_ACCESS_TOKEN = "tutionfe_access_token";
export const AUTH_COOKIE_REFRESH_TOKEN = "tutionfe_refresh_token";
export const AUTH_COOKIE_ROLE = "tutionfe_role";
export const AUTH_COOKIE_STATUS = "tutionfe_status";

export type AuthSessionInput = {
  role: UserRole;
  status: AccountStatus;
  remember?: boolean;
};

export type StoredAuthSession = {
  accessToken: string | null;
  refreshToken: string | null;
  role: UserRole | null;
  status: AccountStatus | null;
};

function setCookie(name: string, value: string, maxAge?: number) {
  const expires = maxAge ? `; max-age=${maxAge}` : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; sameSite=lax${expires}`;
}

function getCookie(name: string) {
  if (typeof document === "undefined") {
    return null;
  }

  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${name}=`));

  return cookie ? decodeURIComponent(cookie.split("=")[1] ?? "") : null;
}

function normalizeRole(value: string | null): UserRole | null {
  return value === "admin" || value === "student" || value === "teacher" ? value : null;
}

function normalizeStatus(value: string | null): AccountStatus | null {
  return value === "approved" || value === "pending_approval" || value === "rejected" ? value : null;
}

export function persistAuthSession({ role, status, remember = true }: AuthSessionInput) {
  if (typeof window === "undefined") {
    return;
  }

  const maxAge = remember ? 60 * 60 * 24 * 7 : undefined;
  setCookie(AUTH_COOKIE_ROLE, role, maxAge);
  setCookie(AUTH_COOKIE_STATUS, status, maxAge);
  window.localStorage.setItem(AUTH_COOKIE_ROLE, role);
  window.localStorage.setItem(AUTH_COOKIE_STATUS, status);
}

export function clearAuthSession() {
  if (typeof window === "undefined") {
    return;
  }

  document.cookie = `${AUTH_COOKIE_ACCESS_TOKEN}=; path=/; max-age=0; sameSite=lax`;
  document.cookie = `${AUTH_COOKIE_REFRESH_TOKEN}=; path=/; max-age=0; sameSite=lax`;
  document.cookie = `${AUTH_COOKIE_ROLE}=; path=/; max-age=0; sameSite=lax`;
  document.cookie = `${AUTH_COOKIE_STATUS}=; path=/; max-age=0; sameSite=lax`;
  window.localStorage.removeItem(AUTH_COOKIE_ACCESS_TOKEN);
  window.localStorage.removeItem(AUTH_COOKIE_REFRESH_TOKEN);
  window.localStorage.removeItem(AUTH_COOKIE_ROLE);
  window.localStorage.removeItem(AUTH_COOKIE_STATUS);
}

export function getStoredAuthSession(): StoredAuthSession {
  if (typeof window === "undefined") {
    return {
      accessToken: null,
      refreshToken: null,
      role: null,
      status: null,
    };
  }

  return {
    accessToken: null,
    refreshToken: null,
    role: normalizeRole(window.localStorage.getItem(AUTH_COOKIE_ROLE) ?? getCookie(AUTH_COOKIE_ROLE)),
    status: normalizeStatus(window.localStorage.getItem(AUTH_COOKIE_STATUS) ?? getCookie(AUTH_COOKIE_STATUS)),
  };
}

export function hasStoredAuthSession() {
  const session = getStoredAuthSession();
  return Boolean(session.role && session.status);
}
