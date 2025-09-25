// DashboardSlice.js
import {createSlice} from '@reduxjs/toolkit';
import {GetDataRequest} from '../../Utils/APIKit';
import {handleApiError} from '../../ErrorScreens/HandleErrors';
import Toast from 'react-native-toast-message';

const dashboardSlice = createSlice({
  name: 'Dash',
  initialState: {
    isLoading: false,
    error: null,
    branchesList: [],
    branchId: null,
    selectedBranch: null,
    dateRange: {
      startDate: null,
      endDate: null,
    },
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
    getBranchesListSuccess(state, action) {
      state.isLoading = false;
      state.error = false;
      state.branchesList = action.payload;
    },
    StoreBranchId(state, action) {
      state.branchId = action.payload;
    },
    StoreSelectedBranchId(state, action) {
      state.selectedBranch = action.payload;
    },
    storeDateRange(state, action) {
      state.dateRange = {
        startDate: action.payload.startDate,
        endDate: action.payload.endDate,
      };
    },
    logoutDashboardall(state, action) {
      (state.branchId = null),
        (state.branchesList = []),
        (state.selectedBranch = null),
        (state.dateRange = {startDate: null, endDate: null});
    },
  },
});

export const {
  startLoading,
  stopLoading,
  hasError,
  getBranchesListSuccess,
  StoreBranchId,
  StoreSelectedBranchId,
  storeDateRange,
  logoutDashboardall,
} = dashboardSlice.actions;

export const GetBranchesList =
  (path, params = {}, service = null) =>
  dispatch => {
    dispatch(startLoading());
    console.log('path', path, 'params', params, 'service', service);
    return GetDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log('braches data API:', response);
          dispatch(getBranchesListSuccess(response.data));
          dispatch(stopLoading());
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        // handleApiError(errorMessage);
        console.log(errorMessage, 'error in dashboard slice');
      });
  };

export const InitializeCall =
  (path, params = {}, service = null) =>
  dispatch => {
    return GetDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log(response.data, 'call');
          Toast.show({
            type: 'success',
            text1: 'We are placing the call',
          });
          dispatch(stopLoading());
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };

// Selectors
export const selectBranchesList = state => state.Dash.branchesList;
export const selectSelectedBranch = state => state.Dash.selectedBranch;
export const selectDateRange = state => state.Dash.filters.dateRange;
export const selectDashboardError = state => state.Dash.error;

export default dashboardSlice.reducer;
