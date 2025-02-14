import { createSlice } from '@reduxjs/toolkit';
import { GetDataRequest } from '../../Utils/APIKit';

const slice = createSlice({
    name: 'Auth',
    initialState: {
        isLoading: false,
        error: null,
        rewardShow: false,
        rewardsData: []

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
        showRewardSuccess(state, action) {
            state.rewardShow = action.payload
        },
        rewardDataSuccess(state, action) {
            state.rewardsData = action.payload
        }


    },
});

export const {
    startLoading,
    stopLoading,
    hasError,
    showRewardSuccess,
    rewardDataSuccess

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