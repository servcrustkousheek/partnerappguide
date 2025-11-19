import AsyncStorage from '@react-native-async-storage/async-storage';
// import {cognitoPool} from '../Utils/cognito-pool';
import {store} from '../Redux/store';
import {signOut} from 'aws-amplify/auth';
import {logoutSuccess} from '../Redux/slices/AuthSlice';
import Toast from 'react-native-toast-message';
import {logoutDashboardall} from '../Redux/slices/DashboardSlice';

export const handleApiError = async (error, customErrorMessage) => {
  if (error.response) {
    console.log('Error Response:', error.response);
    console.log('Status Code:', error.response.status);

    const errorMessage =
      error.response.data?.message || error.response.data?.errorMesssge || error.response.data;

    // if (error.response.status === 400 && error.response.data.errorMesssge === "Not Authorized" || "NotAuthorized") {
    if (
      errorMessage === 'Not Authorized' ||
      errorMessage === 'NotAuthorized' ||
      errorMessage === 'Unauthorized'
    ) {
      Toast.show({
        type: 'error',
        text1: errorMessage,
        text2: 'Please log in again.',
      });
      await logoutUser();
    } else {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage || customErrorMessage,
      });
    }
  } else if (error.request) {
    console.log('No response received:', error.request);
    Toast.show({
      type: 'error',
      text1: 'Network Error',
      text2: 'No response received from the server.',
    });
  } else {
    console.log('Error setting up the request:', error.message);
    Toast.show({
      type: 'error',
      text1: error.message,
      text2: 'An error occurred while setting up the request.',
    });
  }
};

const logoutUser = async () => {
  store.dispatch(logoutSuccess());
  store.dispatch(logoutDashboardall());
  //await AsyncStorage.clear();
  await AsyncStorage.removeItem('REFRESH_TOKEN');
  // cognitoPool.getCurrentUser().signOut();
  await signOut();
};

// const handleApiError = async (error, customErrorMessage) => {
//   if (error.response) {
//     console.log("Error Response:", error.response.data);
//     console.log("Status Code:", error.response.status);

//    // if (error.response.status === 400 && error.response.data.errorMesssge === "Not Authorized" || "NotAuthorized") {
//    if  (error.response.data.errorMesssge || error.response.data.errorMessage === "Not Authorized" || "NotAuthorized" || "Unauthorized") {
//       Toast.show({
//         type: 'error',
//         text1: 'Not Authorized',
//         text2: 'Please log in again.',
//       });
//       await logoutUser();

//     } else {
//       Toast.show({
//         type: 'error',
//         text1: 'Error',
//         text2: error.response.data || customErrorMessage,
//       });
//     }
//   } else if (error.request) {
//     console.log("No response received:", error.request);
//     Toast.show({
//       type: 'error',
//       text1: 'Network Error',
//       text2: 'No response received from the server.',
//     });
//   } else {
//     console.log("Error setting up the request:", error.message);
//     Toast.show({
//       type: 'error',
//       text1: 'Request Error',
//       text2: 'An error occurred while setting up the request.',
//     });
//   }
// };

// const logoutUser = async () => {
//   cognitoPool.getCurrentUser()?.signOut();
//   setUser(null);
//   await AsyncStorage.clear();
// };
