// src/api/userApi.ts
import { createAxiosInstance } from './api';

const BASE_URL_1 = 'https://api.example.com';
const BASE_URL_2 = 'https://auth.example.com';

const token = 'your_access_token';

export const userApi = createAxiosInstance(BASE_URL_1, token, 'value1');
export const authApi = createAxiosInstance(BASE_URL_2, token, 'value1');


// Example for calling api 


// import { userApi } from './userApi';

// const getUsers = async () => {
//   try {
//     const response = await userApi.get('/users');
//     console.log(response.data);
//   } catch (error) {
//     console.error(error);
//   }
// };