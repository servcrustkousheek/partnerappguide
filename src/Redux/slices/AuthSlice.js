// import {createSlice} from '@reduxjs/toolkit';
// import {GetDataRequest} from '../../Utils/APIKit';

// const slice = createSlice({
//   name: 'Auth',
//   initialState: {
//     isLoading: false,
//     error: null,
//     token: false,
//     AuthUser: null,
//    BranchesCount:null,
//    userDetails:{}
//   },
//   reducers: {
//     startLoading(state) {
//       state.isLoading = true;
//     },
//     // Stop LOADING
//     stopLoading(state) {
//       state.isLoading = false;
//     },

//     // HAS ERROR
//     hasError(state, action) {
//       state.isLoading = false;
//       state.error = action.payload;
//     },
//     // SET TOKEN
//     setToken(state, action) {
//       state.token = true;
//     },
//     logoutSuccess(state, action) {
//       state.AuthUser=null;
// state.BranchesCount=null;
// state.userDetails={};

//     },
//     storeAuthUser(state, action) {
//       state.AuthUser = action.payload;
//     },
//     storeBranchesCount(state, action) {
//       state.BranchesCount = action.payload;
//     },
//     storeUserDetails(state, action) {
//       state.userDetails = action.payload;
//     },
//   },
// });

// export const {
//   startLoading,
//   stopLoading,
//   hasError,
//   setToken,
//   logoutSuccess,
//   storeAuthUser,
//   storeBranchesCount,
//   storeUserDetails
// } = slice.actions;

// // export const fetchData = (path, params = {}, service = null) => (dispatch) => {
// //   dispatch(startLoading());

// //   return GetDataRequest(path, params, service)
// //     .then((response) => {
// //       dispatch(fetchDataSuccess(response.data));
// //       return { status: 'SUCCESS', data: response.data }; // Return success with data
// //     })
// //     .catch((error) => {
// //       const errorMessage = error.response?.data || error.message;
// //       dispatch(fetchDataFailure(errorMessage));
// //       return { status: 'ERROR', error: errorMessage }; // Return error with message
// //     });
// // };

// export default slice.reducer;


// AuthSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isLoading: false,
  error: null,
  token: false,
  AuthUser: null,
  BranchesCount: null,
  userDetails: null,  // Changed from {} to null for better null checking
  isAuthenticated: false // Added to track auth state
};

const authSlice = createSlice({
  name: 'Auth',
  initialState: {
    isLoading: false,
    error: null,
    AuthUser: null,
    BranchesCount: null,
    userDetails: {},
  },
  reducers: {
    startLoading: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    stopLoading: (state) => {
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
    clearError: (state) => {
      state.error = null;
    }
  }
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
} = slice.actions;

// Selectors
export const selectIsAuthenticated = (state) => state.Auth.isAuthenticated;
export const selectUserDetails = (state) => state.Auth.userDetails;
export const selectBranchesCount = (state) => state.Auth.BranchesCount;
export const selectAuthError = (state) => state.Auth.error;

export default authSlice.reducer;
