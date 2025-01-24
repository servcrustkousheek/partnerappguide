import React, {useEffect, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {Provider} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import PermissionStack from './src/Stacks/PermissionStack';
import NoInternet from './src/ErrorScreens/NoInternet';
import {store, persistor} from './src/Redux/store';
import {addEventListener} from '@react-native-community/netinfo';
import {StatusBar} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {PersistGate} from 'redux-persist/integration/react';
import Toast from 'react-native-toast-message';

const App = () => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    console.log('App is connected');
    const unsubscribe = addEventListener(state => {
      setIsConnected(state.isConnected);
    });
    unsubscribe();
  }, []);

  return (
    <>
      <StatusBar backgroundColor={'#fff'} barStyle="dark-content" />
      <NavigationContainer>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <SafeAreaProvider>
              <GestureHandlerRootView style={{flex: 1}}>
                {/* {isConnected ? (
                  <PermissionStack />
                ) : (
                  <NoInternet setIsConnected={setIsConnected} />
                )} */}
                <PermissionStack />

                <Toast />
              </GestureHandlerRootView>
            </SafeAreaProvider>
          </PersistGate>
        </Provider>
      </NavigationContainer>
    </>
  );
};

export default App;
