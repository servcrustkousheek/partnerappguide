// import {createSlice} from '@reduxjs/toolkit';
// import {GetDataRequest} from '../../Utils/APIKit';
// import { handleApiError } from '../../ErrorScreens/HandleErrors';

// const slice = createSlice({
//   name: 'Dash',
//   initialState: {
//     isLoading: false,
//     error: null,
//     branchesList:[]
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
//    getBranchesListSuccess(state,action){
//     state.isLoading = false;
//     state.error = false;
//     state.branchesList=action.payload
//    }
//   },
// });

// export const {
//   startLoading,
//   stopLoading,
//   hasError,
//  getBranchesListSuccess,
// } = slice.actions;

// export const GetBranchesList = (path, params = {}, service = null) => (dispatch) => {
//   dispatch(startLoading());

//   return GetDataRequest(path, params, service)
//     .then((response) => {
//         if (response && (response.status === 200 || response.status === 201)) {
//                   console.log("braches data :: ",response.data);
//                   dispatch(getBranchesListSuccess(response.data));
//                   dispatch(stopLoading())
//                   return { status: 'SUCCESS', data: response.data }; // Return success with data
//                 } else {
//                     dispatch(stopLoading())
//                   throw new Error("Unexpected response from server");

//                 }

//     })
//     .catch((error) => {
//       const errorMessage = error;
//       dispatch(stopLoading())
//       handleApiError(errorMessage);
//       //dispatch(fetchDataFailure(errorMessage,"Error fetching dashboard data"));
//       return {error: errorMessage }; // Return error with message
//     });
// };

// export default slice.reducer;
// import {createSlice} from '@reduxjs/toolkit';
// import {GetDataRequest} from '../../Utils/APIKit';
// import { handleApiError } from '../../ErrorScreens/HandleErrors';

// const slice = createSlice({
//   name: 'Dash',
//   initialState: {
//     isLoading: false,
//     error: null,
//     branchesList: []
//   },
//   reducers: {
//     startLoading: (state) => {
//       state.isLoading = true;
//     },
//     stopLoading: (state) => {
//       state.isLoading = false;
//     },
//     hasError: (state, action) => {
//       state.isLoading = false;
//       state.error = action.payload;
//     },
//     getBranchesListSuccess: (state, action) => {
//       state.isLoading = false;
//       state.error = null;
//       state.branchesList = action.payload;
//     }
//   }
// });

// export const {
//   startLoading,
//   stopLoading,
//   hasError,
//   getBranchesListSuccess,
// } = slice.actions;

// export const GetBranchesList = (path, params = {}, service = null) => async (dispatch) => {
//   dispatch(startLoading());
//   try {
//     const response = await GetDataRequest(path, params, service);
//     if (response && (response.status === 200 || response.status === 201)) {
//       dispatch(getBranchesListSuccess(response.data));
//       return { status: 'SUCCESS', data: response.data };
//     } else {
//       throw new Error("Unexpected response from server");
//     }
//   } catch (error) {
//     dispatch(hasError(error.message));
//     handleApiError(error);
//     return { status: 'ERROR', error: error.message };
//   } finally {
//     dispatch(stopLoading());
//   }
// };

// export default slice.reducer;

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
    logoutDashboardall(state, action){
      state.branchId=null,
      state.branchesList =[],
      state.selectedBranch=null,
      state.dateRange={startDate: null,
        endDate: null,}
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
  logoutDashboardall
} = dashboardSlice.actions;

export const GetBranchesList =
  (path, params = {}, service = null) =>
  dispatch => {
    dispatch(startLoading());

    return GetDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log('braches data :: ', response.data);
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
