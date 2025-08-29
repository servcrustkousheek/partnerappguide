import React from 'react';
import { SafeAreaView, View, Text, TouchableOpacity } from 'react-native';

import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {
  CancelledBricksSales,
  CancelledOrders,
  ConfirmedBricksSales,
  ConfirmedOnlineSales,
  DeliveredBricksSales,
  DeliveredOrders,
  DispatchBricksSales,
  DispatchOnlineOrders,
  Footer,
  Header,
  PlacedBricksSales,
  PlacedOnlineSales,
  Profile,
  Master,
  SettlePage,
  NotificationScreen,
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
        initialRouteName="footer"
        screenOptions={({navigation, route}) => ({
          contentStyle: {backgroundColor: '#fff'},
          header: () => <Header route={route} navigation={navigation} />,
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
          name="settlepage"
          component={SettlePage}
         options={({ navigation }) => ({
    header: () => (
      <SafeAreaView style={{ backgroundColor: 'purple' }}>
  <View
    style={{
      height: 56,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {/* Back Button (left aligned) */}
    <TouchableOpacity
      onPress={() => navigation.goBack()}
      style={{ position: 'absolute', left: 15, padding: 8 }}
    >
      <Text style={{ color: 'white' }}>Back</Text>
    </TouchableOpacity>

    {/* Center Title */}
    <Text style={{ color: 'white', fontSize: 18, textAlign: 'center' }}>
      My Custom Header
    </Text>
  </View>
</SafeAreaView>


    ),
    contentStyle: { backgroundColor: BRANDCOLOR },
  })}
        />

          <Stack.Screen
          name="NotificationScreen"
          component={NotificationScreen}
          options={{
            headerShown: false,
            contentStyle: {backgroundColor: BRANDCOLOR},
          }}
        />
        <Stack.Screen
          name="master"
          component={Master}
          options={{
            contentStyle: {backgroundColor: 'transparent'},
          }}
        />
        <Stack.Group>
          <Stack.Screen name="placedorders" component={PlacedOnlineSales} />
          <Stack.Screen
            name="confirmedorders"
            component={ConfirmedOnlineSales}
          />
          <Stack.Screen
            name="dispatchorders"
            component={DispatchOnlineOrders}
          />
          <Stack.Screen name="deliveredorders" component={DeliveredOrders} />
          <Stack.Screen name="cancelledorders" component={CancelledOrders} />
        </Stack.Group>

        <Stack.Group>
          <Stack.Screen
            name="placedbricksorders"
            component={PlacedBricksSales}
          />
          <Stack.Screen
            name="confirmedbricksorders"
            component={ConfirmedBricksSales}
          />
          <Stack.Screen
            name="dispatchbricksorders"
            component={DispatchBricksSales}
          />
          <Stack.Screen
            name="deliveredbricksorders"
            component={DeliveredBricksSales}
          />
          <Stack.Screen
            name="cancelledbricksorders"
            component={CancelledBricksSales}
          />
        </Stack.Group>
      </Stack.Navigator>
    </>
  );
};

export default MainStack;
