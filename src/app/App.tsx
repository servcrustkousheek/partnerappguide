// src/app/App.tsx
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import Providers from './providers';
import RootNavigator from '../navigation/RootNavigator';
import AppInitializer from './AppInitializer';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { StatusBar } from 'react-native';
import Dashboard from '../screens/DashBoard/Dashboard';
import DashPage from '../screens/DashBoard/DashPage';

const App = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <Providers>
          <NavigationContainer>
            <AppInitializer>
              {/* <RootNavigator /> */}
              <SafeAreaView style={{ flex: 1 }}>
                <StatusBar barStyle="light-content" backgroundColor="#e22e2e" />
                {/* <Dashboard/> */}
                <DashPage />
              </SafeAreaView>
            </AppInitializer>
          </NavigationContainer>
        </Providers>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
};

export default App;
