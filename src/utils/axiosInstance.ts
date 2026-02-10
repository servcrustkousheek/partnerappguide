// src/utils/axiosInstance.ts
import { createAxiosInstance } from './api';
import { PRESTAGING } from '../config/config';

// OMS API Instance
export const omsApi = createAxiosInstance(
  PRESTAGING.URI,
  undefined, // Token will be added via interceptor
  undefined
);

// Onboarding API Instance
export const onboardingApi = createAxiosInstance(
  PRESTAGING.ONBOARDING_AUTH_URL,
  undefined,
  undefined
);

// OMS No Auth API Instance
export const omsNoAuthApi = createAxiosInstance(
  PRESTAGING.OMS_NOAUTH_URL,
  undefined,
  undefined
);

// Rewards API Instance
export const rewardsApi = createAxiosInstance(
  PRESTAGING.REWARD_URL,
  undefined,
  undefined
);

// Logistics API Instance
export const logisticsApi = createAxiosInstance(
  PRESTAGING.LOGISTIC_URL,
  undefined,
  undefined
);

// Example for setting token dynamically
export const setApiToken = (token: string) => {
  omsApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  onboardingApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  rewardsApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  logisticsApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};

export const clearApiToken = () => {
  delete omsApi.defaults.headers.common['Authorization'];
  delete onboardingApi.defaults.headers.common['Authorization'];
  delete rewardsApi.defaults.headers.common['Authorization'];
  delete logisticsApi.defaults.headers.common['Authorization'];
};