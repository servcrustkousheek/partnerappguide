import React, {useEffect, useState, Suspense, useCallback} from 'react';
import {AuthStack, MainStack, SplashScreen} from './index';
import {useDispatch, useSelector} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {cognitoPool} from '../Utils/cognito-pool';
import {storeAuthUser} from '../Redux/slices/AuthSlice';

const PermissionStack = () => {
  const {token, AuthUser} = useSelector(state => state.Auth);
  const [Loading, setIsLoading] = useState(true);
  const dispatch = useDispatch();

  console.log(AuthUser);

  useEffect(() => {
    getSession();
    setTimeout(() => {
      setIsLoading(false);
    }, 2500);
  }, []);

  const getSession = useCallback(async () => {
    const storageToken = await AsyncStorage.getItem('REFRESH_TOKEN');

    cognitoPool.storage.sync(function (err, res) {
      if (res !== 'SUCCESS') return;

      const user = cognitoPool.getCurrentUser();
      if (!user) return;

      user.getSession(async (err, session) => {
        if (err) return;

        const sessionToken = session.getAccessToken().getJwtToken();
        if (sessionToken === JSON.parse(storageToken)?.token) {
          dispatch(storeAuthUser(user));
        } else {
        //  await AsyncStorage.clear();
        await AsyncStorage.removeItem( 'REFRESH_TOKEN')
        }
      });
    });
  }, []);

  return (
    <>
      {Loading ? <SplashScreen /> : !AuthUser ? <AuthStack /> : <MainStack />}
    </>
  );
};

export default PermissionStack;
