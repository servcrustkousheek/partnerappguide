import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import DashboardStack from './DashboardStack';
import ConfigStack from './ConfigStack';
import OrdersStack from './OrdersStack';
import VehiclesStack from './VehiclesStack';
import SalesStack from './SalesStack';


export type BottomTabParamList = {
  DashboardTab: undefined;
  ConfigTab: undefined;
  OrdersTab: undefined;
  VehiclesTab: undefined;
  SalesTab: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarIcon: ({ color }: { color: string }) => {
          let icon = '⬤';

          switch (route.name) {
            case 'DashboardTab':
              icon = '📊';
              break;
            case 'ConfigTab':
              icon = '⚙️';
              break;
            case 'OrdersTab':
              icon = '📦';
              break;
            case 'VehiclesTab':
              icon = '🚗';
              break;
            case 'SalesTab':
              icon = '💰';
              break;
          }

          return <Text style={{ color, fontSize: 16 }}>{icon}</Text>;
        },
      })}
    >
      <Tab.Screen name="DashboardTab" component={DashboardStack} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="ConfigTab" component={ConfigStack} options={{ title: 'Config' }} />
      <Tab.Screen name="OrdersTab" component={OrdersStack} options={{ title: 'Orders' }} />
      <Tab.Screen name="VehiclesTab" component={VehiclesStack} options={{ title: 'Vehicles' }} />
      <Tab.Screen name="SalesTab" component={SalesStack} options={{ title: 'Sales' }} />
    </Tab.Navigator>
  );
}

export default BottomTabs;
