// src/app/rootReducer.ts
import { combineReducers } from '@reduxjs/toolkit'
import { persistReducer } from 'redux-persist'
import AsyncStorage from '@react-native-async-storage/async-storage'

/* Example slice (placeholder) */
const dummyReducer = (state = { value: 0 }) => state

const rootReducer = combineReducers({
  dummy: dummyReducer,
})

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['dummy'], // which slices to persist
}

export default persistReducer(persistConfig, rootReducer)
