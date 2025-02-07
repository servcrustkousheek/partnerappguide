import {View, Text, StatusBar} from 'react-native';
import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {
  AddDriver,
  AddVehicle,
  DashBoard,
  Drivers,
  EditVehicleDetails,
  Footer,
  Header,
  Profile,
  Master,
  TripDetails,
  Vehicles,
  ViewDocuments,
} from './index';
import {BRANDCOLOR} from '../Utils/Colors';

const Stack = createNativeStackNavigator();
const MainStack = () => {
  return (
    <>
      <Stack.Navigator
        screenOptions={({navigation, route}) => ({
          contentStyle: {backgroundColor: '#fff'},
          header: () => <Header route={route} navigation={navigation} />,
          animation: 'slide_from_right',
        })}>
        <Stack.Screen
          name="footer"
          component={Footer}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="profile"
          component={Profile}
          options={{
            headerShown: false,
            contentStyle: {backgroundColor: BRANDCOLOR},
          }}
        />
           <Stack.Screen
          name="master"
          component={Master}
          options={{
            contentStyle: {backgroundColor: BRANDCOLOR},
          }}
        />
      </Stack.Navigator>
    </>
  );
};

export default MainStack;
