import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SalesScreen from '../screens/Sales/SalesScreen';

export type SalesStackParamList = { Sales: undefined };
const Stack = createNativeStackNavigator<SalesStackParamList>();

export default function SalesStack() {
  return (
    <Stack.Navigator
      initialRouteName="Sales"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Sales" component={SalesScreen} />
    </Stack.Navigator>
  );
}
