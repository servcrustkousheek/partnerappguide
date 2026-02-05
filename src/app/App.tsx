// src/app/App.tsx
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import Providers from './providers';
import RootNavigator from '../navigation/RootNavigator';
import AppInitializer from './AppInitializer';

const App = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Providers>
        <NavigationContainer>
          <AppInitializer>
            <RootNavigator />
          </AppInitializer>
        </NavigationContainer>
      </Providers>
    </GestureHandlerRootView>
  );
};

export default App;
