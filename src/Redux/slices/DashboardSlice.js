import {createSlice} from '@reduxjs/toolkit';
import {GetDataRequest} from '../../Utils/APIKit';
import { handleApiError } from '../../ErrorScreens/HandleErrors';

const slice = createSlice({
  name: 'Dash',
  initialState: {
    isLoading: false,
    error: null,
    branchesList:[]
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
   getBranchesListSuccess(state,action){
    state.isLoading = false;
    state.error = false;
    state.branchesList=action.payload
   }
  },
});

export const {
  startLoading,
  stopLoading,
  hasError,
 getBranchesListSuccess,
} = slice.actions;

export const GetBranchesList = (path, params = {}, service = null) => (dispatch) => {
  dispatch(startLoading());

  return GetDataRequest(path, params, service)
    .then((response) => {
        if (response && (response.status === 200 || response.status === 201)) {
                  console.log("Dashboard braches data :: ",response.data);
                  dispatch(getBranchesListSuccess(response.data));
                  dispatch(stopLoading())
                  return { status: 'SUCCESS', data: response.data }; // Return success with data
                } else {
                    dispatch(stopLoading())
                  throw new Error("Unexpected response from server");

                }
   
    })
    .catch((error) => {  
      const errorMessage = error;
      dispatch(stopLoading())
      handleApiError(errorMessage);
      dispatch(fetchDataFailure(errorMessage,"Error fetching dashboard data"));
      return { status: 'ERROR', error: errorMessage }; // Return error with message
    });
};

export default slice.reducer;
