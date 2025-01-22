import {combineReducers} from 'redux';

import AsyncStorage from '@react-native-async-storage/async-storage';

import authReducer from './slices/AuthSlice';

// ----------------------------------------------------------------------
export const rootPersistConfig = {
  key: 'root',
  storage: AsyncStorage,
  keyPrefix: 'redux-',
  whitelist: [],
};

const rootReducer = combineReducers({
  Auth: authReducer,
});

export default rootReducer;
