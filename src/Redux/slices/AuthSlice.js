import {createSlice} from '@reduxjs/toolkit';
import {GetDataRequest} from '../../Utils/APIKit';

const slice = createSlice({
  name: 'Auth',
  initialState: {
    isLoading: false,
    error: null,
    token: false,
    AuthUser: null,
   BranchesCount:null,
   userDetails:{}
  },
  reducers: {
    startLoading(state) {
      state.isLoading = true;
    },
    // Stop LOADING
    stopLoading(state) {
      state.isLoading = false;
    },

    // HAS ERROR
    hasError(state, action) {
      state.isLoading = false;
      state.error = action.payload;
    },
    // SET TOKEN
    setToken(state, action) {
      state.token = true;
    },
    logoutSuccess(state, action) {
      state.AuthUser=null;
state.BranchesCount=null;
state.userDetails={};

    },
    storeAuthUser(state, action) {
      state.AuthUser = action.payload;
    },
    storeBranchesCount(state, action) {
      state.BranchesCount = action.payload;
    },
    storeUserDetails(state, action) {
      state.userDetails = action.payload;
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
  storeUserDetails
} = slice.actions;

// export const fetchData = (path, params = {}, service = null) => (dispatch) => {
//   dispatch(startLoading());

//   return GetDataRequest(path, params, service)
//     .then((response) => {
//       dispatch(fetchDataSuccess(response.data));
//       return { status: 'SUCCESS', data: response.data }; // Return success with data
//     })
//     .catch((error) => {
//       const errorMessage = error.response?.data || error.message;
//       dispatch(fetchDataFailure(errorMessage));
//       return { status: 'ERROR', error: errorMessage }; // Return error with message
//     });
// };

export default slice.reducer;
