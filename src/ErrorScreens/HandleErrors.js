import AsyncStorage from "@react-native-async-storage/async-storage";
import { cognitoPool } from "../Utils/cognito-pool";
import { dispatch } from "../Redux/store";
import { logoutSuccess } from "../Redux/slices/AuthSlice";

export const handleApiError = async (error, customErrorMessage) => {
    if (error.response) {
      console.log("Error Response:", error.response.data);
      console.log("Status Code:", error.response.status);
      
     // if (error.response.status === 400 && error.response.data.errorMesssge === "Not Authorized" || "NotAuthorized") {
     if  (error.response.data.message || error.response.data.errorMessage === "Not Authorized" || "NotAuthorized" || "Unauthorized") {
        Toast.show({
          type: 'error',
          text1: 'Not Authorized',
          text2: 'Please log in again.',
        });
        await logoutUser();

      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: error.response.data || customErrorMessage,
        });
      }
    } else if (error.request) {
      console.log("No response received:", error.request);
      Toast.show({
        type: 'error',
        text1: 'Network Error',
        text2: 'No response received from the server.',
      });
    } else {
      console.log("Error setting up the request:", error.message);
      Toast.show({
        type: 'error',
        text1: 'Request Error',
        text2: 'An error occurred while setting up the request.',
      });
    }
  };

  const logoutUser = async () => {
    cognitoPool.getCurrentUser().signOut(); 
     dispatch(logoutSuccess())
    await AsyncStorage.clear();
  };