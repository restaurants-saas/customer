import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { clearToken, getToken, setToken } from "@/lib/api/token";

/**
 * Client-side auth state. localStorage remains the source of truth for the
 * token (the axios interceptor reads it directly); this slice mirrors it so the
 * UI can react to login/logout and so we know when bootstrap has completed.
 */
interface AuthState {
  token: string | null;
  /** True once we've read the initial token from storage on the client. */
  initialized: boolean;
}

const initialState: AuthState = {
  token: null,
  initialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    /** Hydrate from localStorage on first client render. */
    bootstrap(state) {
      state.token = getToken();
      state.initialized = true;
    },
    setCredentials(state, action: PayloadAction<{ token: string }>) {
      state.token = action.payload.token;
      state.initialized = true;
      setToken(action.payload.token);
    },
    logout(state) {
      state.token = null;
      clearToken();
    },
  },
});

export const { bootstrap, setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
