// src/redux/slices/rewardSlice.js
import {createSlice} from '@reduxjs/toolkit';
import {Linking} from 'react-native';
import {GetDataRequest, PostDataRequest} from '../../Utils/APIKit';
import { handleApiError } from '../../ErrorScreens/HandleErrors';

const slice = createSlice({
  name: 'rewards',
  initialState: {
    error: null,
    rewardsData: [],
    filterRewardsData: [],
    rewardsError: null,
    filterRewardsError: null,
    rewardsLoaded: false,
    filterRewardsLoaded: false,
    Linking: false,
  },
  reducers: {
    startRewardsLoading(state) {
      state.rewardsLoaded = true;
    },
    stopRewardsLoading(state) {
      state.rewardsLoaded = false;
    },
    startfilterRewardsLoading(state) {
      state.filterRewardsLoaded = true;
    },
    stopfilterRewardsLoading(state) {
      state.filterRewardsLoaded = false;
    },

    rewardData(state, action) {
      // state.isLoading = false;
      state.rewardsData = action.payload;
    },

    filterRewardData(state, action) {
      // state.isLoading = false;
      state.filterRewardsData = action.payload;
    },

    resetFilterRewards(state) {
      state.filterRewardsData = [];
    },

    rewardDataError(state, action) {
      // state.isLoading = false;
      state.rewardsError = action.payload;
    },

    filterRewardDataError(state, action) {
      // state.isLoading = false;
      state.filterRewardsError = action.payload;
    },
    redeemRewardError(state, action) {
      // state.isLoading = false;
      state.error = action.payload;
    },
    startLoading(state) {
      state.Linking = true;
    },
    stopLoading(state) {
      state.Linking = false;
    },
  },
});

export const {
  startLoading,
  stopLoading,
  hasError,
  rewardData,
  filterRewardData,
  resetFilterRewards,
  rewardDataError,
  filterRewardDataError,
  startRewardsLoading,
  stopRewardsLoading,
  startfilterRewardsLoading,
  stopfilterRewardsLoading,
  redeemRewardError,
} = slice.actions;

export default slice.reducer;

export const fetchRewardsData = () => async dispatch => {
  try {
    dispatch(startRewardsLoading());

    const res = await PostDataRequest(
      'referralPointsRedemptions/operatorRewards',
      null,
      'reward',
    );
    console.log('fetchRewardsData res', res.data);

    if (res && (res.status === 200 || res.status === 201)) {
      if (res.data) {
        dispatch(rewardData(res.data));
      }
    } else {
      dispatch(rewardDataError('Unexpected response'));
    }
  } catch (err) {
    dispatch(rewardDataError(err.response?.data || err.message));
    console.log(err.response?.data || err.message);
    console.log('fetchRewardsData error', err);
      handleApiError(err);
  } finally {
    dispatch(stopRewardsLoading());
  }
};

export const fetchRewardsByDate = payload => async dispatch => {
  try {
    dispatch(startfilterRewardsLoading());
    const res = await PostDataRequest(
      'referralPointsRedemptions/operatorRewardsBreakup',
      payload,
      'reward',
    );
    console.log('fetchRewardsByDate res object', res);
    if (res && (res.status === 200 || res.status === 201)) {
      console.log('fetchRewardsByDate res', res.data);

      if (res.data) {
        dispatch(filterRewardData(res.data));
      }
    } else {
      dispatch(filterRewardDataError('Unexpected response'));
    }
  } catch (err) {
    dispatch(filterRewardDataError(err.response?.data || err.message));
    console.log(err.response?.data || err.message);
    handleApiError(err);
  } finally {
    dispatch(stopfilterRewardsLoading());
  }
};

export const redeemReward = plinkId => async dispatch => {
  try {
    dispatch(startLoading());

    const res = await GetDataRequest(
      `salesmarketing/Mason/payoutLinkDetails/${plinkId}`,
      null,
      'reward',
    );

    console.log('res get mapping redeem reward', res.data.redeemUrl);
    if (res.data.redeemUrl) {
      Linking.openURL(res.data.redeemUrl).catch(err => {
        console.error('Failed to open URL:', err);
      });
    } else {
      console.warn('redeemUrl not found in response');
    }
  } catch (err) {
    console.error('redeemReward error', err);
    dispatch(redeemRewardError(err.response?.data || err.message));
    handleApiError(err);
  } finally {
    dispatch(stopLoading());
  }
};
