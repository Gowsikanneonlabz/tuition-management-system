import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AccountStatus, UserRole } from "@/types/auth";

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  role: UserRole | null;
  status: AccountStatus | null;
  isLoading: boolean;
  isHydrated: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number | null;
  error: string | null;
}

const initialState: AuthState = {
  token: null,
  refreshToken: null,
  role: null,
  status: null,
  isLoading: false,
  isHydrated: false,
  isRefreshing: false,
  lastSyncedAt: null,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthState(
      state,
      action: PayloadAction<Partial<Pick<AuthState, "token" | "refreshToken" | "role" | "status" | "isLoading" | "isHydrated" | "isRefreshing" | "lastSyncedAt" | "error">>>, 
    ) {
      Object.assign(state, action.payload);
    },
    setAuthHydrated(state, action: PayloadAction<boolean>) {
      state.isHydrated = action.payload;
      state.isLoading = false;
    },
    setAuthRefreshing(state, action: PayloadAction<boolean>) {
      state.isRefreshing = action.payload;
    },
    recordAuthSync(state) {
      state.lastSyncedAt = Date.now();
    },
    clearAuthState(state) {
      Object.assign(state, initialState);
    },
  },
});

export const { setAuthState, setAuthHydrated, setAuthRefreshing, recordAuthSync, clearAuthState } = authSlice.actions;
export default authSlice.reducer;