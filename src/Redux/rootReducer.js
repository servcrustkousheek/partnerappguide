import {combineReducers} from 'redux';

import AsyncStorage from '@react-native-async-storage/async-storage';

import authReducer from './slices/AuthSlice';
import { store } from './store';
import { persistReducer } from 'redux-persist';
import dashReducer from './slices/DashboardSlice'; 
import vehicleReducer from './slices/VehicleSlice';


import saleReducer from './slices/SalesSlice';

import bricksReducer from './slices/BricksSalesSlice';

// ----------------------------------------------------------------------
export const rootPersistConfig = {
  key: 'root',
  storage: AsyncStorage,
  keyPrefix: 'redux-',
  whitelist: [],
};
export const AuthPersistConfig = {
  key: 'Auth',
  storage: AsyncStorage,
};

const rootReducer = combineReducers({
  Auth: persistReducer(AuthPersistConfig, authReducer),
  Dash: dashReducer,
  Vehicle:vehicleReducer,


  



  Sale: saleReducer,
  Bricks: bricksReducer,
});

export default rootReducer;
