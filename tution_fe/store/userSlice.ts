import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface UserState {
  id: string | null;
  name: string;
  email: string;
  avatar: string | null;
}

const initialState: UserState = {
  id: null,
  name: "",
  email: "",
  avatar: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserState(state, action: PayloadAction<Partial<UserState>>) {
      Object.assign(state, action.payload);
    },
    clearUserState() {
      return initialState;
    },
  },
});

export const { setUserState, clearUserState } = userSlice.actions;
export default userSlice.reducer;