import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ConfigScreen from '../screens/Config/ConfigScreen';

export type ConfigStackParamList = { Config: undefined };
const Stack = createNativeStackNavigator<ConfigStackParamList>();

export default function ConfigStack() {
  return (
    <Stack.Navigator
      initialRouteName="Config"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Config" component={ConfigScreen} />
    </Stack.Navigator>
  );
}
