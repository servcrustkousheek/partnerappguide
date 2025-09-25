import React, {useEffect, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {Provider} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import PermissionStack from './src/Stacks/PermissionStack';
import NoInternet from './src/ErrorScreens/NoInternet';
import {store, persistor} from './src/Redux/store';
// import NetInfo from '@react-native-community/netinfo';
import {StatusBar, AppState} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {PersistGate} from 'redux-persist/integration/react';
import Toast from 'react-native-toast-message';
import {
  requestUserPermission,
  notificationListner,
  getFCMToken,
} from './src/Notifications/NotificationServices';
import {BottomSheetModalProvider} from '@gorhom/bottom-sheet';
import {SystemBars} from 'react-native-edge-to-edge';
import {Amplify} from 'aws-amplify';
import {amplifyConfig} from './amplifyconfiguration';
Amplify.configure(amplifyConfig());

const App = () => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
    return () => {
      subscription.remove();
    };
  }, []);

  const handleAppStateChange = async nextAppState => {
    if (nextAppState === 'background') {
      // console.warn("App is in Background Mode.");
    }

    if (nextAppState === 'active') {
      await requestUserPermission();
      await notificationListner();
    }

    if (nextAppState === 'inactive') {
      console.warn('App is in inactive Mode.');
    }
  };

  useEffect(() => {
    let mounted = true;

    if (mounted) {
      getToken();
    }
    return () => {
      mounted = false;
    };
  }, []);

  const getToken = async () => {
    try {
      // const to = await getFCMToken();
    } catch (e) {
      console.log('notification error');
      console.error(e);
    }
  };

  // useEffect(() => {
  //   const checkConnection = async () => {
  //     const state = await NetInfo.fetch({useCache: false});
  //     setIsConnected(state.isConnected);
  //   };

  //   checkConnection();
  //   const unsubscribe = NetInfo.addEventListener(state => {
  //     setIsConnected(state.isConnected);
  //   });
  //   unsubscribe();
  // }, []);

  return (
    <>
      <SystemBars style={'light'} />
      <NavigationContainer>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <SafeAreaProvider>
              <GestureHandlerRootView style={{flex: 1}}>
                <BottomSheetModalProvider>
                  {/* {isConnected ? (
                  <PermissionStack />
                ) : (
                  <NoInternet setIsConnected={setIsConnected} />
                )} */}
                  <PermissionStack />
                  <Toast />
                </BottomSheetModalProvider>
              </GestureHandlerRootView>
            </SafeAreaProvider>
          </PersistGate>
        </Provider>
      </NavigationContainer>
    </>
  );
};

export default App;


