"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { clearAuthSession, getStoredAuthSession } from "@/lib/auth";
import { getCurrentUser } from "@/services/auth.service";
import { clearAuthState, recordAuthSync, setAuthHydrated, setAuthState } from "@/store/authSlice";
import { clearUserState, setUserState } from "@/store/userSlice";
import { useAppDispatch } from "@/store/hooks";

const AUTH_STORAGE_KEYS = ["tutionfe_role", "tutionfe_status"];

export function AuthBootstrap() {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function syncSession() {
      const session = getStoredAuthSession();

      if (!session.role || !session.status) {
        dispatch(clearAuthState());
        dispatch(clearUserState());
        dispatch(setAuthHydrated(true));
        return;
      }

      dispatch(
        setAuthState({
            token: null,
            refreshToken: null,
          role: session.role,
          status: session.status,
          isLoading: false,
          error: null,
        }),
      );
      dispatch(recordAuthSync());

      try {
        const user = await getCurrentUser();
        if (cancelled) {
          return;
        }

        dispatch(setUserState(user));
      } catch {
        if (cancelled) {
          return;
        }

        clearAuthSession();
        dispatch(clearAuthState());
        dispatch(clearUserState());
      } finally {
        if (!cancelled) {
          dispatch(setAuthHydrated(true));
        }
      }
    }

    void syncSession();

    const handleStorage = (event: StorageEvent) => {
      if (!event.key || !AUTH_STORAGE_KEYS.includes(event.key)) {
        return;
      }

      const session = getStoredAuthSession();
      if (!session.role || !session.status) {
        dispatch(clearAuthState());
        dispatch(clearUserState());
        return;
      }

      dispatch(
        setAuthState({
            token: null,
            refreshToken: null,
          role: session.role,
          status: session.status,
          isLoading: false,
          error: null,
        }),
      );
      dispatch(recordAuthSync());
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      cancelled = true;
      window.removeEventListener("storage", handleStorage);
    };
  }, [dispatch, pathname, router]);

  return null;
}