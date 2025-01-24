import {View, Text, StatusBar} from 'react-native';
import React, {useEffect} from 'react';
import {DashBoardTab} from '../../Stacks';
import {useDispatch, useSelector} from 'react-redux';
import {GetDataRequest} from '../../Utils/APIKit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {cognitoPool} from '../../Utils/cognito-pool';
import {storeAuthUser} from '../../Redux/slices/AuthSlice';

const DashBoard = () => {
  const {AuthUser} = useSelector(state => state.Auth);
  console.log('Dashboard', AuthUser);
  const dispatch = useDispatch();
  // useEffect(() => {
  //   GetBranches();
  // }, []);
  // const GetBranches = async () => {
  //   if (!AuthUser?.pool?.clientId) {
  //     console.error('No companyId provided to getBranches.');
  //     return;
  //   }
  //   try {
  //     const res = await GetDataRequest(
  //       `companybranches/getBranches/${AuthUser?.pool?.clientId}`,
  //       null,
  //       'onboard',
  //     );
  //     if (res && (res.status === 200 || res.status === 201)) {
  //       console.log('braches data :: ', res.data);
  //     } else {
  //       throw new Error('Unexpected response from server');
  //     }
  //   } catch (err) {
  //     // console.error(err?.status);
  //     handleApiError(err, err.response.data.error);
  //   }
  // };

  // const handleApiError = async (error, customErrorMessage) => {
  //   if (error.response) {
  //     console.log('Error Response:', error.response.data);
  //     console.log('Status Code:', error.response.status);

  //     // if (error.response.status === 400 && error.response.data.errorMesssge === "Not Authorized" || "NotAuthorized") {
  //     if (
  //       error.response.data.errorMesssge ||
  //       error.response.data.errorMessage === 'Not Authorized' ||
  //       'NotAuthorized' ||
  //       'Unauthorized'
  //     ) {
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
  //     console.log('No response received:', error.request);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Network Error',
  //       text2: 'No response received from the server.',
  //     });
  //   } else {
  //     console.log('Error setting up the request:', error.message);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Request Error',
  //       text2: 'An error occurred while setting up the request.',
  //     });
  //   }
  // };

  // const logoutUser = async () => {
  //   cognitoPool.getCurrentUser()?.signOut();
  //   dispatch(storeAuthUser(null));
  //   await AsyncStorage.clear();
  // };
  return (
    <>
      <StatusBar backgroundColor={'#fff'} barStyle="dark-content" />
      <DashBoardTab />
    </>
  );
};

export default DashBoard;
