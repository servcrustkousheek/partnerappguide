// import { View, Text, Image, StyleSheet } from 'react-native';
// import React from 'react';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// const Tab = createBottomTabNavigator();
// import { DashBoard, Header } from '../../Stacks/index.js';
// import CustomButton from '../../Components/CustomButton.js';
// import MyOrders from '../MyOrders/MyOrders.js';
// import Sales from '../Sales/Sales.js';
// import Vehicles from '../Vehicles/Vehicles.js';
// import Stocks from '../Stocks/Stocks.js';
// import { SvgUri } from 'react-native-svg';


// const Footer = () => {
//   return (
//     <>
//       <Tab.Navigator
//         initialRouteName="dashboard"
//         screenOptions={({ navigation, route }) => ({
//           header: () => <Header route={route} navigation={navigation} />,
//           tabBarActiveTintColor: '#fff',
//           tabBarInactiveTintColor: 'rgba(255,255,255,0.6)',
//           tabBarShowLabel: true,
//           tabBarStyle: {
//             height: 75,
//             backgroundColor: '#282A37',
//             borderTopWidth: 0,
//             borderTopEndRadius: 30,
//             borderTopStartRadius: 30,
//             position: 'absolute',
//             bottom: 0,

//             left: 0,
//             right: 0,
//             elevation: 0,
//             paddingBottom: 10,
//           },
//           tabBarLabelStyle: {
//             fontSize: 12,
//             marginTop: 3,
//           },
//         })}>
//         <Tab.Screen
//           name="myOrders"
//           component={MyOrders}
//           options={{
//             title: 'My Orders',
//             tabBarIcon: ({ focused }) => (
//               <SvgUri
//                 uri={
//                   'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/My%20Orders.svg'
//                 }
//                 style={{
//                   width: 24,
//                   height: 24,
//                   tintColor: focused ? '#fff' : 'rgba(255,255,255,0.6)',
//                 }}
//                 resizeMode="contain"
//               />
//             ),
//           }}
//         />
//         <Tab.Screen
//           name="sales"
//           component={Sales}
//           options={{
//             title: 'Sales',
//             tabBarIcon: ({ focused }) => (
//               <SvgUri
//                 uri={
//                   'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Sales.svg'
//                 }
//                 style={{
//                   width: 24,
//                   height: 24,
//                   tintColor: focused ? '#fff' : 'rgba(255,255,255,0.6)',
//                 }}
//                 resizeMode="contain"
//               />
//             ),
//           }}
//         />
//         <Tab.Screen
//           name="dashboard"
//           component={DashBoard}
//           options={{
//             tabBarHideOnKeyboard: true,
//             title: '',
//             tabBarIcon: () => (
//               <View style={styles.centerIconContainer}>
//                 <SvgUri
//                   uri={
//                     'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Dashboard.svg'
//                   }
//                   style={styles.centerIcon}
//                 />
//               </View>
//             ),
//             tabBarButton: props => <CustomButton {...props} />,
//           }}
//         />
//         <Tab.Screen
//           name="vehicles"
//           component={Vehicles}
//           options={{
//             title: 'Vehicles',
//             tabBarIcon: ({ focused }) => (
//               <SvgUri
//                 uri={
//                   'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Vehicles.svg'
//                 }
//                 style={{
//                   width: 24,
//                   height: 24,
//                   tintColor: focused ? '#fff' : 'rgba(255,255,255,0.6)',
//                 }}
//                 resizeMode="contain"
//               />
//             ),
//           }}
//         />
//         <Tab.Screen
//           name="stocks"
//           component={Stocks}
//           options={{
//             title: 'Stock',
//             tabBarIcon: ({ focused }) => (
//               <SvgUri
//                 uri={
//                   'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Stock.svg'
//                 }
//                 style={{
//                   width: 24,
//                   height: 24,
//                   tintColor: focused ? '#fff' : 'rgba(255,255,255,0.6)',
//                 }}
//                 resizeMode="contain"
//               />
//             ),
//           }}
//         />
//       </Tab.Navigator>
//     </>
//   );
// };

// const styles = StyleSheet.create({
//   tabContainer: {
//     flexDirection: 'column',
//     alignItems: 'center',
//     justifyContent: 'center',
//     width: 70, // Ensures enough space for icon and label
//     height: 70,
//     marginTop: 40,
//     gap: 4,
//   },
//   icon: focused => ({
//     width: 24,
//     height: 24,
//     color: '#fff',
//   }),
//   label: focused => ({
//     fontSize: 12,
//     marginTop: 5, // Adds space between the icon and text
//     color: '#fff',
//     fontWeight: focused ? '900' : 'normal',
//   }),
//   centerIconContainer: {
//     alignItems: 'center',
//     justifyContent: 'center',
//     // backgroundColor:"red",
//     marginTop: 30
//   },
//   centerIcon: {
//     width: 60,
//     height: 60,
//     resizeMode: 'contain',
//   },
// });

// export default Footer;
import { View, Text, StyleSheet } from 'react-native';
import React, { useState, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Svg, Path, G, Defs, ClipPath, Rect,SvgUri } from 'react-native-svg';

import axios from 'axios';

const Tab = createBottomTabNavigator();
import { DashBoard, Header } from '../../Stacks/index.js';
import CustomButton from '../../Components/CustomButton.js';
import MyOrders from '../MyOrders/MyOrders.js';
import Sales from '../Sales/Sales.js';
import Vehicles from '../Vehicles/Vehicles.js';
import Stocks from '../Stocks/Stocks.js';

// Icon URLs
const ICON_URLS = {
  myOrders: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/My%20Orders.svg',
  sales: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Sales.svg',
  //dashboard: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Dashboard.svg',
  vehicles: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Vehicles.svg',
  stocks: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Stock.svg'
};

// Custom component that fetches and renders SVG with color override
const ColorableSvgIcon = ({ url, color, style }) => {
  const [svgContent, setSvgContent] = useState(null);
  
  useEffect(() => {
    const fetchSvg = async () => {
      try {
        const response = await axios.get(url);
        setSvgContent(response.data);
      } catch (error) {
        console.error('Error fetching SVG:', error);
      }
    };
    
    fetchSvg();
  }, [url]);
  
  if (!svgContent) {
    return null;
  }
  
  // Extract SVG path data using regex (simplified approach)
  const pathMatch = svgContent.match(/<path[^>]*d="([^"]*)"[^>]*>/g);
  const viewBoxMatch = svgContent.match(/viewBox="([^"]*)"/);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 24 24';
  
  if (!pathMatch) {
    return null;
  }
  
  return (
    <Svg width={style.width || 24} height={style.height || 24} viewBox={viewBox} style={style}>
      <G fill={color}>
        {pathMatch.map((pathStr, index) => {
          const dMatch = pathStr.match(/d="([^"]*)"/);
          if (dMatch) {
            return <Path key={index} d={dMatch[1]} fill={color} />;
          }
          return null;
        })}
      </G>
    </Svg>
  );
};

const Footer = () => {
  return (
    <>
      <Tab.Navigator
        initialRouteName="dashboard"
        screenOptions={({ navigation, route }) => ({
          header: () => <Header route={route} navigation={navigation} />,
          tabBarActiveTintColor: '#fff',
          tabBarInactiveTintColor: 'rgba(255,255,255,0.6)',
          tabBarShowLabel: true,
          tabBarStyle: {
            height: 75,
            backgroundColor: '#282A37',
            borderTopWidth: 0,
            borderTopEndRadius: 30,
            borderTopStartRadius: 30,
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            elevation: 0,
            paddingBottom: 10,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            marginTop: 3,
          },
        })}>
        <Tab.Screen
          name="myOrders"
          component={MyOrders}
          options={{
            title: 'My Orders',
            tabBarIcon: ({ focused }) => (
              <ColorableSvgIcon
                url={ICON_URLS.myOrders}
                color={focused ? '#fff' : 'rgba(255,255,255,0.6)'}
                style={{ width: 24, height: 24 }}
              />
            ),
          }}
        />
        <Tab.Screen
          name="sales"
          component={Sales}
          options={{
            title: 'Sales',
            tabBarIcon: ({ focused }) => (
              <ColorableSvgIcon
                url={ICON_URLS.sales}
                color={focused ? '#fff' : 'rgba(255,255,255,0.6)'}
                style={{ width: 24, height: 24 }}
              />
            ),
          }}
        />
        {/* <Tab.Screen
          name="dashboard"
          component={DashBoard}
          options={{
            tabBarHideOnKeyboard: true,
            title: '',
            tabBarIcon: () => (
              <View style={styles.centerIconContainer}>
                <ColorableSvgIcon
                  url={ICON_URLS.dashboard}
                  color="#fff"
                  style={styles.centerIcon}
                />
              </View>
            ),
            tabBarButton: props => <CustomButton {...props} />,
          }}
        /> */}

<Tab.Screen
          name="dashboard"
          component={DashBoard}
          options={{
            tabBarHideOnKeyboard: true,
            title: '',
            tabBarIcon: () => (
              <View style={styles.centerIconContainer}>
                <SvgUri
                  uri={
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Dashboard.svg'
                  }
                  style={styles.centerIcon}
                />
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
            tabBarIcon: ({ focused }) => (
              <ColorableSvgIcon
                url={ICON_URLS.vehicles}
                color={focused ? '#fff' : 'rgba(255,255,255,0.6)'}
                style={{ width: 24, height: 24 }}
              />
            ),
          }}
        />
        <Tab.Screen
          name="stocks"
          component={Stocks}
          options={{
            title: 'Stock',
            tabBarIcon: ({ focused }) => (
              <ColorableSvgIcon
                url={ICON_URLS.stocks}
                color={focused ? '#fff' : 'rgba(255,255,255,0.6)'}
                style={{ width: 24, height: 24 }}
              />
            ),
          }}
        />
      </Tab.Navigator>
    </>
  );
};

const styles = StyleSheet.create({
  centerIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30
  },
  centerIcon: {
    width: 60,
    height: 60,
  },
});

export default Footer;