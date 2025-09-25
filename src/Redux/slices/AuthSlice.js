// AuthSlice.js
import {createSlice} from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'Auth',
  initialState: {
    isLoading: false,
    error: null,
    AuthUser: null,
    BranchesCount: null,
    userDetails: {},
    isAuthenticated: false, // Added to track auth state
  },
  reducers: {
    startLoading: state => {
      state.isLoading = true;
      state.error = null;
    },
    stopLoading: state => {
      state.isLoading = false;
    },
    hasError: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    setToken: (state, action) => {
      state.token = true;
      state.isAuthenticated = true;
    },
    logoutSuccess(state, action) {
      state.AuthUser = null;
      state.BranchesCount = null;
      state.userDetails = {};
    },
    storeAuthUser: (state, action) => {
      state.AuthUser = action.payload;
      state.isAuthenticated = true;
    },
    storeBranchesCount: (state, action) => {
      state.BranchesCount = action.payload;
    },
    storeUserDetails: (state, action) => {
      state.userDetails = action.payload;
    },
    clearError: state => {
      state.error = null;
    },
  },
});

export const {
  startLoading,
  stopLoading,
  hasError,
  setToken,
  logoutSuccess,
  storeAuthUser,
  storeBranchesCount,
  storeUserDetails,
} = authSlice.actions;

// Selectors
export const selectIsAuthenticated = state => state.Auth.isAuthenticated;
export const selectUserDetails = state => state.Auth.userDetails;
export const selectBranchesCount = state => state.Auth.BranchesCount;
export const selectAuthError = state => state.Auth.error;

export default authSlice.reducer;
