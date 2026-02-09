import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import VehiclesScreen from '../screens/Vehicles/VehiclesScreen';

export type VehiclesStackParamList = { Vehicles: undefined };
const Stack = createNativeStackNavigator<VehiclesStackParamList>();

export default function VehiclesStack() {
  return (
    <Stack.Navigator
      initialRouteName="Vehicles"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Vehicles" component={VehiclesScreen} />
    </Stack.Navigator>
  );
}
