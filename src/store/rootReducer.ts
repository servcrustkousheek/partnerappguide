// src/store/rootReducer.ts
import { combineReducers } from '@reduxjs/toolkit';
import { persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { authReducer } from '../redux/slices/authSlice/auth.slice';
import { vehicleReducer } from '../redux/slices/vehicleSlice/vehicle.slice';

const rootReducer = combineReducers({
  auth: authReducer,
  vehicle: vehicleReducer,  
});

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['auth'], // Only persist auth, vehicle data should be fresh
};

export default persistReducer(persistConfig, rootReducer);