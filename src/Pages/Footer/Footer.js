import {View, Text, Image, StyleSheet} from 'react-native';
import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

const Tab = createBottomTabNavigator();
import {DashBoard, Header} from '../../Stacks/index.js';
import CustomButton from '../../Components/CustomButton.js';
import MyOrders from '../MyOrders/MyOrders.js';
import Sales from '../Sales/Sales.js';
import Vehicles from '../Vehicles/Vehicles.js';
import Stocks from '../Stocks/Stocks.js';

const Footer = () => {
  return (
    <>
      <Tab.Navigator
        initialRouteName="dashboard"
        screenOptions={({navigation, route}) => ({
          header: () => <Header route={route} navigation={navigation} />,
          tabBarInactiveTintColor: 'gray',
          tabBarActiveTintColor: '#fff',
          tabBarStyle: {
            height: 80,
            backgroundColor: '#282A37',
            borderTopRightRadius: 20,
            borderTopLeftRadius: 20,
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
          },
          tabBarShowLabel: false,
        })}>
        <Tab.Screen
          name="myOrders"
          component={MyOrders}
          options={{
            title: 'My Orders',
            tabBarIcon: ({focused}) => (
              <View style={styles.tabContainer}>
                <Image
                  source={{uri: 'myorders'}}
                  style={[styles.icon(focused)]}
                  resizeMode="contain"
                />
                <Text style={[styles.label(focused)]}>My Orders</Text>
              </View>
            ),
          }}
        />
        <Tab.Screen
          name="sales"
          component={Sales}
          options={{
            title: 'Sales',
            tabBarIcon: ({focused}) => (
              <View style={styles.tabContainer}>
                <Image
                  source={{uri: 'sale'}}
                  style={[styles.icon(focused)]}
                  resizeMode="contain"
                />
                <Text style={[styles.label(focused)]}>Sales</Text>
              </View>
            ),
          }}
        />
        <Tab.Screen
          name="dashboard"
          component={DashBoard}
          options={{
            tabBarHideOnKeyboard: true,
            title: '',
            tabBarIcon: () => (
              <View style={styles.centerIconContainer}>
                <Image source={{uri: 'brandlogo'}} style={styles.centerIcon} />
              </View>
            ),
            tabBarButton: props => <CustomButton {...props} />,
          }}
        />
        <Tab.Screen
          name="vehicles"
          component={Vehicles}
          options={{
            title: 'Vehicles',
            tabBarIcon: ({focused}) => (
              <View style={styles.tabContainer}>
                <Image
                  source={{uri: 'vehicle'}}
                  style={[styles.icon(focused)]}
                  resizeMode="contain"
                />
                <Text style={[styles.label(focused)]}>Vehicles</Text>
              </View>
            ),
          }}
        />
        <Tab.Screen
          name="stocks"
          component={Stocks}
          options={{
            title: 'Stock',
            tabBarIcon: ({focused}) => (
              <View style={styles.tabContainer}>
                <Image
                  source={{uri: 'stock'}}
                  style={[styles.icon(focused)]}
                  resizeMode="contain"
                />
                <Text style={[styles.label(focused)]}>Stock</Text>
              </View>
            ),
          }}
        />
      </Tab.Navigator>
    </>
  );
};

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    width: 70, // Ensures enough space for icon and label
    height: 70,
    marginTop: 40,
    gap: 4,
  },
  icon: focused => ({
    width: 24,
    height: 24,
    color: '#fff',
  }),
  label: focused => ({
    fontSize: 12,
    marginTop: 5, // Adds space between the icon and text
    color: '#fff',
    fontWeight: focused ? '900' : 'normal',
  }),
  centerIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerIcon: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
});

export default Footer;
