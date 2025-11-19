// import React, {useEffect, useState, Suspense, useCallback} from 'react';
// import {AuthStack, MainStack, SplashScreen} from './index';
// import {useDispatch, useSelector} from 'react-redux';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// // import {cognitoPool} from '../Utils/cognito-pool';
// import {getCurrentUser, fetchAuthSession} from 'aws-amplify/auth';
// import {storeAuthUser} from '../Redux/slices/AuthSlice';

// const PermissionStack = () => {
//   const {token, AuthUser} = useSelector(state => state.Auth);
//   const [Loading, setIsLoading] = useState(true);
//   const dispatch = useDispatch();

//   console.log(AuthUser);

//   useEffect(() => {
//     // getSession();
//     checkSession();
//     setTimeout(() => {
//       setIsLoading(false);
//     }, 2500);
//   }, []);

//   // const getSession = useCallback(async () => {
//   //   const storageToken = await AsyncStorage.getItem('REFRESH_TOKEN');

//   //   cognitoPool.storage.sync(function (err, res) {
//   //     if (res !== 'SUCCESS') return;

//   //     const user = cognitoPool.getCurrentUser();
//   //     if (!user) return;

//   //     user.getSession(async (err, session) => {
//   //       if (err) return;

//   //       const sessionToken = session.getAccessToken().getJwtToken();
//   //       if (sessionToken === JSON.parse(storageToken)?.token) {
//   //         dispatch(storeAuthUser(user));
//   //       } else {
//   //       //  await AsyncStorage.clear();
//   //       await AsyncStorage.removeItem( 'REFRESH_TOKEN')
//   //       }
//   //     });
//   //   });
//   // }, []);

//   const checkSession = async () => {
//     try {
//       // ✅ Check if user is already authenticated
//       const user = await getCurrentUser();
//       const session = await fetchAuthSession();

//       // You can store the access token in AsyncStorage if you need
//       const sessionToken = session.tokens?.accessToken?.toString();
//       const storageToken = JSON.parse(
//         await AsyncStorage.getItem('REFRESH_TOKEN'),
//       );

//       if (sessionToken && sessionToken === storageToken?.token) {
//         dispatch(storeAuthUser(user));
//       } else {
//         await AsyncStorage.removeItem('REFRESH_TOKEN');
//       }
//     } catch (err) {
//       console.log('No valid session found:', err);
//       await AsyncStorage.removeItem('REFRESH_TOKEN');
//     } finally {
//       setTimeout(() => setIsLoading(false), 1500);
//     }
//   };

//   console.log('AuthUser in permissionstack', AuthUser);

//   return (
//     <>
//       {Loading ? <SplashScreen /> : !AuthUser ? <AuthStack /> : <MainStack />}
//     </>
//   );
// };

// export default PermissionStack;



import React, {useEffect, useState, useRef} from 'react';
import {AuthStack, MainStack, SplashScreen} from './index';
import {useDispatch, useSelector} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {getCurrentUser, fetchAuthSession} from 'aws-amplify/auth';
import {storeAuthUser} from '../Redux/slices/AuthSlice';

const PermissionStack = () => {
  const {token, AuthUser} = useSelector(state => state.Auth);
  const [showSplash, setShowSplash] = useState(true);
  const [isSessionChecked, setIsSessionChecked] = useState(false);
  const [isAnimationComplete, setIsAnimationComplete] = useState(false);
  const [hasMinimumTimeElapsed, setHasMinimumTimeElapsed] = useState(false);
  const dispatch = useDispatch();
  const startTime = useRef(Date.now());

  console.log(AuthUser);

  useEffect(() => {
    checkSession();
    
    // ═══════════════════════════════════════════════════════════
    // ⏱️ Optional: Minimum splash time for better UX
    // Ensures splash shows for at least 2 seconds even if
    // session check and animation both complete faster
    // ═══════════════════════════════════════════════════════════
    const MINIMUM_SPLASH_TIME = 2000; // 2 seconds minimum
    
    const timer = setTimeout(() => {
      setHasMinimumTimeElapsed(true);
    }, MINIMUM_SPLASH_TIME);
    
    return () => clearTimeout(timer);
  }, []);

  // ═══════════════════════════════════════════════════════════
  // 🔄 Hide splash when ALL conditions are met:
  // 1. Session check complete
  // 2. Animation complete
  // 3. Minimum time elapsed (for good UX)
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (isSessionChecked && isAnimationComplete && hasMinimumTimeElapsed) {
      const elapsed = Date.now() - startTime.current;
      console.log(`✅ All conditions met - hiding splash (total: ${elapsed}ms)`);
      setShowSplash(false);
    }
  }, [isSessionChecked, isAnimationComplete, hasMinimumTimeElapsed]);

  const checkSession = async () => {
    try {
      const user = await getCurrentUser();
      const session = await fetchAuthSession();

      const sessionToken = session.tokens?.accessToken?.toString();
      const storageToken = JSON.parse(
        await AsyncStorage.getItem('REFRESH_TOKEN'),
      );

      if (sessionToken && sessionToken === storageToken?.token) {
        dispatch(storeAuthUser(user));
      } else {
        await AsyncStorage.removeItem('REFRESH_TOKEN');
      }
    } catch (err) {
      console.log('No valid session found:', err);
      await AsyncStorage.removeItem('REFRESH_TOKEN');
    } finally {
      console.log('✅ Session check complete');
      setIsSessionChecked(true);
    }
  };

  // ═══════════════════════════════════════════════════════════
  // 🎬 Animation completion callback
  // ═══════════════════════════════════════════════════════════
  const handleAnimationComplete = () => {
    console.log('✅ Animation complete');
    setIsAnimationComplete(true);
  };

  console.log('AuthUser in permissionstack', AuthUser);
  console.log('Conditions:', {
    sessionChecked: isSessionChecked,
    animationComplete: isAnimationComplete,
    minimumTimeElapsed: hasMinimumTimeElapsed,
  });

  return (
    <>
      {showSplash ? (
        <SplashScreen onAnimationComplete={handleAnimationComplete} />
      ) : !AuthUser ? (
        <AuthStack />
      ) : (
        <MainStack />
      )
      }
    </>
  );
};

export default PermissionStack;
