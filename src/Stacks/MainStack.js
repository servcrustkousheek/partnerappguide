import React from 'react';
import {View, Text, TouchableOpacity, StatusBar} from 'react-native';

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
  PaymentSettle,
  CustomerOrders,
  Paymentdue,
  PaymentdueBrick,
  PaymentRecieved,
  PaymentrecievedAgreegate,
  PaymentrecievedBrickAL,
  PaymentRecievedBrick,
  RecentTransactions,
  ReportHub,
  NotificationScreen,
  TripDetails,
  Vehicles,
  ViewDocuments,
  Rewards,
  AddSales,
} from './index';
import {BRANDCOLOR} from '../Utils/Colors';
import {SvgUri} from 'react-native-svg';
import {SafeAreaView} from 'react-native-safe-area-context';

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
          options={({navigation}) => ({
            header: () => (
              <SafeAreaView style={{backgroundColor: '#148B7E'}}>
                  <StatusBar backgroundColor="#148B7E" barStyle="light-content" />
                <View
                  style={{
                    height: 56,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  {/* Back Button (left aligned) */}
                  <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={{position: 'absolute', left: 15, padding: 8}}>
                    <SvgUri
                      uri={
                        'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/arrowbackwhite.svg'
                      }
                      height={22}
                      width={22}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>

                  {/* Center Title */}
                  <Text
                    style={{color: 'white', fontSize: 20, textAlign: 'center'}}>
                    Customer Order History
                  </Text>
                </View>
              </SafeAreaView>
            ),
            contentStyle: {backgroundColor: BRANDCOLOR},
          })}
        />

           <Stack.Screen
          name="reporthub"
          component={ReportHub}
          options={({navigation}) => ({
            header: () => (
              <SafeAreaView style={{backgroundColor: '#148B7E'}}>
                  <StatusBar backgroundColor="#148B7E" barStyle="light-content" />
                <View
                  style={{
                    height: 56,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  {/* Back Button (left aligned) */}
                  <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={{position: 'absolute', left: 15, padding: 8}}>
                    <SvgUri
                      uri={
                        'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/arrowbackwhite.svg'
                      }
                      height={22}
                      width={22}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>

                  {/* Center Title */}
                  <Text
                    style={{color: 'white', fontSize: 20, textAlign: 'center'}}>
                   Report Hub
                  </Text>
                </View>
              </SafeAreaView>
            ),
               contentStyle: { backgroundColor: '#FFFFFF' },
          })}
        />



        <Stack.Screen
          name="customerOrders"
          component={CustomerOrders}
          options={({navigation}) => ({
            header: () => (
              <SafeAreaView style={{backgroundColor: 'white'}}>
                  <StatusBar backgroundColor="white" barStyle="light-content" />
                <View
                  style={{
                    height: 56,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  {/* Back Button (left aligned) */}
                  <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={{position: 'absolute', left: 15, padding: 8}}>
                    {/* <Text style={{ color: 'white' }}>Back</Text> */}
                    <SvgUri
                      uri={
                        'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/back.svg'
                      }
                      height={26}
                      width={26}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>

                  {/* Center Title */}
                  <Text
                    style={{
                      color: '#333333',
                      fontSize: 20,
                      textAlign: 'center',
                    }}>
                    Customer Order History
                  </Text>
                </View>
              </SafeAreaView>
            ),
            contentStyle: {backgroundColor: BRANDCOLOR},
          })}
        />
        <Stack.Screen
          name="paymentsettle"
          component={PaymentSettle}
          options={{
            header: () => (
              <SafeAreaView>
                <View></View>
              </SafeAreaView>
            ),
            contentStyle: {backgroundColor: BRANDCOLOR},
          }}
        />

        <Stack.Screen
          name="Rewards"
          component={Rewards}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="AddSales"
          component={AddSales}
          options={{
            headerShown: false,
            // contentStyle: {backgroundColor: BRANDCOLOR},
          }}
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

         <Stack.Screen
          name="recentTransactions"
          component={RecentTransactions}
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
          <Stack.Screen name="Paymentdue" component={Paymentdue} />
           <Stack.Screen name="PaymentdueBrick" component={PaymentdueBrick} />
           <Stack.Screen name="PaymentRecieved" component={PaymentRecieved} />
            <Stack.Screen name="PaymentRecievedBrick" component={PaymentRecievedBrick} />
            
             <Stack.Screen name="PaymentrecievedAgreegate" component={PaymentrecievedAgreegate}
               options={{
            headerShown: false,
          }} />

                  <Stack.Screen name="PaymentrecievedBrickAL" component={PaymentrecievedBrickAL}
               options={{
            headerShown: false,
          }} />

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
