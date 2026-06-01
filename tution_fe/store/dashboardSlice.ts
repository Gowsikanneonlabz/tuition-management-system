import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface DashboardState {
  activeModule: string;
  selectedFilters: Record<string, string>;
  loading: boolean;
}

const initialState: DashboardState = {
  activeModule: "overview",
  selectedFilters: {},
  loading: false,
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setActiveModule(state, action: PayloadAction<string>) {
      state.activeModule = action.payload;
    },
    setDashboardFilters(state, action: PayloadAction<Record<string, string>>) {
      state.selectedFilters = action.payload;
    },
    setDashboardLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
  },
});

export const { setActiveModule, setDashboardFilters, setDashboardLoading } = dashboardSlice.actions;
export default dashboardSlice.reducer;