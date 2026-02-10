import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import FleetManagementScreen from '../screens/Vehicles/FleetManagementScreen';
import VehicleListScreen from '../screens/Vehicles/VehicleListScreen';
import { VehicleCategory } from '../redux/slices/vehicleSlice/type';

export type VehiclesStackParamList = {
  FleetManagement: undefined;
  VehicleList: {
    categoryId: string;
    categoryName: string;
    category: VehicleCategory;
  };
};

const Stack = createNativeStackNavigator<VehiclesStackParamList>();

export default function VehiclesStack() {
  return (
    <Stack.Navigator
      initialRouteName="FleetManagement"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="FleetManagement" component={FleetManagementScreen} />
      <Stack.Screen name="VehicleList" component={VehicleListScreen} />
    </Stack.Navigator>
  );
}