import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {BRANDCOLOR} from '../Utils/Colors';
import {Login} from '.';
import PasswordLogIn from '../Pages/LoginScreens/PasswordLogIn';

const Stack = createNativeStackNavigator();
const AuthStack = () => {
  return (
    <>
      <Stack.Navigator
        screenOptions={{
          contentStyle: {backgroundColor: '#fff'},
        }}
        initialRouteName="Login">
        <Stack.Screen
          name="Login"
          component={Login}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="PasswordLogIn"
          component={PasswordLogIn}
          options={{
            headerShown: false,
          }}
        />
      </Stack.Navigator>
    </>
  );
};
33;
export default AuthStack;
