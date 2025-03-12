// import React, {useState} from 'react';
// import {
//   StyleSheet,
//   Animated,
//   TouchableOpacity,
//   View,
//   Text,
//   Image,
// } from 'react-native';
// import {TabView, SceneMap} from 'react-native-tab-view';
// import DashAggregates from '../Pages/DashBoardScreens/DashAggregates';
// import DashBricks from '../Pages/DashBoardScreens/DashBricks';
// import {SCREEN_WIDTH} from '../Utils/Dimensions';
// import {SvgUri} from 'react-native-svg';

// const styles = StyleSheet.create({
//   tabBar: {
//     flexDirection: 'row',
//     backgroundColor: 'white',
//     paddingVertical: 10,
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//   },
//   tabItem: {
//     height: 40,
//     width: SCREEN_WIDTH / 2.3,
//     alignItems: 'center',
//     flexDirection: 'row',
//     borderRadius: 10,
//     borderWidth: 0.5,
//     borderColor: '#B6B0B0',
//     justifyContent: 'space-around',
//     paddingHorizontal: 5,
//   },
//   selectedTab: i => {
//     let backgroundColor;
//     switch (i) {
//       case 0:
//         backgroundColor = '#5372E7'; // Blue for the first tab
//         break;
//       case 1:
//         backgroundColor = '#F4694C'; // Red for the second tab
//         break;
//       case 2:
//         backgroundColor = 'black'; // Black for the third tab
//         break;
//       default:
//         backgroundColor = '#F0F0F0'; // Default color
//     }
//     return {backgroundColor};
//   },
//   unselectedTab: {
//     backgroundColor: '#F0F0F0',
//   },
//   tabText: {
//     textAlign: 'center',
//     color: '#ffffff',
//     fontSize: 14,
//     fontWeight: '400',
//   },
//   unselectedText: {
//     color: '#000000',
//     fontSize: 14,
//     fontWeight: '400',
//   },
// });

// const renderScene = SceneMap({
//   first: DashAggregates,
//   second: DashBricks,
//   // third: DashAggregates,
// });

// const DashBoardTab = () => {
//   const [index, setIndex] = useState(0);

//   const routes = [
//     {key: 'first', title: 'Aggregates'},
//     {key: 'second', title: 'Bricks'},
//     // {key: 'third', title: 'RMC'},
//   ];

//   const renderTabBar = props => {
//     const inputRange = props.navigationState.routes.map((_, i) => i);

//     return (
//       <View style={styles.tabBar}>
//         {props.navigationState.routes.map((route, i) => {
//           const opacity = props.position.interpolate({
//             inputRange,
//             outputRange: inputRange.map(inputIndex =>
//               inputIndex === i ? 1 : 0.5,
//             ),
//           });

//           const isActive = i === props.navigationState.index;

//           return (
//             <TouchableOpacity
//               key={route.key}
//               style={[
//                 styles.tabItem,
//                 isActive ? styles.selectedTab(i) : styles.unselectedTab,
//               ]}
//               onPress={() => setIndex(i)}>
//               <Animated.Text
//                 style={[
//                   styles.tabText,
//                   !isActive && styles.unselectedText,
//                   {opacity},
//                 ]}>
//                 {route.title}
//               </Animated.Text>
//               {route.key === 'first' && (
//                 <SvgUri
//                   uri={
//                     isActive
//                       ? 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Aggregates%20white.svg'
//                       : 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Aggregates%20Black.svg'
//                   }
//                   resizeMode="contain"
//                   style={{height: 22, width: 22}}
//                   tintColor={isActive ? 'white' : 'black'}
//                 />
//               )}

//               {route.key === 'second' && (
//                 <SvgUri
//                   uri={
//                     isActive
//                       ? 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Bricks%20White.svg'
//                       : 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Bricks%20Black.svg'
//                   }
//                   resizeMode="contain"
//                   style={{height: 22, width: 42}}
//                   tintColor={isActive ? 'white' : 'black'}
//                 />
//               )}
//               {/* {route.key === 'third' && (
//                 <Image
//                   source={{uri: 'rmc'}}
//                   resizeMode="contain"
//                   style={{height: 22, width: 22}}
//                   tintColor={isActive ? 'white' : 'black'}
//                 />
//               )} */}
//             </TouchableOpacity>
//           );
//         })}
//       </View>
//     );
//   };

//   return (
//     <TabView
//       navigationState={{index, routes}}
//       renderScene={renderScene}
//       renderTabBar={renderTabBar}
//       onIndexChange={setIndex}
//     />
//   );
// };

// export default DashBoardTab;
import React, {useState, useRef} from 'react';
import {
  StyleSheet,
  Animated,
  TouchableOpacity,
  View,
  Text,
  Platform,
  SafeAreaView,
} from 'react-native';
import {TabView} from 'react-native-tab-view';
import DashAggregates from '../Pages/DashBoardScreens/DashAggregates';
import DashBricks from '../Pages/DashBoardScreens/DashBricks';
import {SCREEN_WIDTH} from '../Utils/Dimensions';
import {SvgUri} from 'react-native-svg';
import Animated2 from 'react-native-reanimated';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingVertical: 10,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    // Add shadow for iOS
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  tabItem: {
    height: 40,
    width: SCREEN_WIDTH / 2.3,
    alignItems: 'center',
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: '#B6B0B0',
    justifyContent: 'space-around',
    paddingHorizontal: 5,
  },
  selectedTab: i => {
    let backgroundColor;
    switch (i) {
      case 0:
        backgroundColor = '#5372E7'; // Blue for the first tab
        break;
      case 1:
        backgroundColor = '#F4694C'; // Red for the second tab
        break;
      case 2:
        backgroundColor = 'black'; // Black for the third tab
        break;
      default:
        backgroundColor = '#F0F0F0'; // Default color
    }
    return {backgroundColor};
  },
  unselectedTab: {
    backgroundColor: '#F0F0F0',
  },
  tabText: {
    textAlign: 'center',
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '400',
  },
  unselectedText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '400',
  },
  sceneContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
});

const DashBoardTab = () => {
  const [index, setIndex] = useState(0);
  
  // Use explicit routes array
  const routes = [
    {key: 'first', title: 'Aggregates'},
    {key: 'second', title: 'Bricks'},
  ];

  // Define scene renderer manually instead of using SceneMap
  const renderScene = ({route}) => {
    switch (route.key) {
      case 'first':
        return (
          <View style={styles.sceneContainer}>
            <DashAggregates />
          </View>
        );
      case 'second':
        return (
          <View style={styles.sceneContainer}>
            <DashBricks />
          </View>
        );
      default:
        return null;
    }
  };

  const renderTabBar = props => {
    return (
      <View style={styles.tabBar}>
        {props.navigationState.routes.map((route, i) => {
          const isActive = i === index;

          return (
            <TouchableOpacity
              key={route.key}
              style={[
                styles.tabItem,
                isActive ? styles.selectedTab(i) : styles.unselectedTab,
              ]}
              activeOpacity={0.7}
              onPress={() => setIndex(i)}>
              <Text
                style={[
                  styles.tabText,
                  !isActive && styles.unselectedText,
                ]}>
                {route.title}
              </Text>

              {route.key === 'first' && (
                <View style={{width: 22, height: 22}}>
                  <SvgUri
                    uri={
                      isActive
                        ? 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Aggregates%20white.svg'
                        : 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Aggregates%20Black.svg'
                    }
                    width={22}
                    height={22}
                  />
                </View>
              )}

              {route.key === 'second' && (
                <View style={{width: 42, height: 22}}>
                  <SvgUri
                    uri={
                      isActive
                        ? 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Bricks%20White.svg'
                        : 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Bricks%20Black.svg'
                    }
                    width={42}
                    height={22}
                  />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <TabView
        navigationState={{index, routes}}
        renderScene={renderScene}
        renderTabBar={renderTabBar}
        onIndexChange={setIndex}
        initialLayout={{width: SCREEN_WIDTH}}
        swipeEnabled={true}
        lazy={false}
      />
    </SafeAreaView>
  );
};

export default DashBoardTab;