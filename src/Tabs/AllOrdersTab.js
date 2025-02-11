import React, {useState} from 'react';
import {
  StyleSheet,
  Animated,
  TouchableOpacity,
  View,
  Text,
  Image,
} from 'react-native';
import {TabView} from 'react-native-tab-view';

import {SCREEN_WIDTH} from '../Utils/Dimensions';
import OrdersAggregates from '../Pages/MyOrders/OrdersAggregates';
import OrdersBricks from '../Pages/MyOrders/OrdersBricks';
import {dispatch} from '../Redux/store';
import {IsTabPressed} from '../Redux/slices/SalesSlice';
import {IsTabBricksPressed} from '../Redux/slices/BricksSalesSlice';
import {SvgUri} from 'react-native-svg';

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
    paddingVertical: 10,
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  tabItem: {
    height: 40,
    width: SCREEN_WIDTH / 2.2,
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
  },
  unselectedText: {
    color: '#000000',
  },
});

const renderScene = ({route}) => {
  switch (route.key) {
    case 'first':
      return <OrdersAggregates />;
    case 'second':
      return <OrdersBricks />;

    default:
      return null;
  }
};

const AllOrdersTab = () => {
  const [index, setIndex] = useState(0);

  const routes = [
    {key: 'first', title: 'Aggregates'},
    {key: 'second', title: 'Bricks'},
    // {key: 'third', title: 'RMC'},
  ];

  const renderTabBar = props => {
    const inputRange = props.navigationState.routes.map((_, i) => i);

    return (
      <View style={styles.tabBar}>
        {props.navigationState.routes.map((route, i) => {
          const opacity = props.position.interpolate({
            inputRange,
            outputRange: inputRange.map(inputIndex =>
              inputIndex === i ? 1 : 0.5,
            ),
          });
          const isActive = i === props.navigationState.index;
          return (
            <TouchableOpacity
              key={route.key}
              style={[
                styles.tabItem,
                isActive ? styles.selectedTab(i) : styles.unselectedTab,
              ]}
              onPress={() => {
                setIndex(i);
                if (route.key === 'first') {
                  dispatch(IsTabPressed(true));
                } else if (route.key === 'second') {
                  dispatch(IsTabBricksPressed(true));
                }
              }}>
              <Animated.Text
                style={[
                  styles.tabText,
                  !isActive && styles.unselectedText,
                  {opacity},
                ]}>
                {route.title}
              </Animated.Text>
              {route.key === 'first' && (
                <SvgUri
                  uri={
                    isActive
                      ? 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Aggregates%20white.svg'
                      : 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Aggregates%20Black.svg'
                  }
                  resizeMode="contain"
                  style={{height: 22, width: 22}}
                  tintColor={isActive ? 'white' : 'black'}
                />
              )}

              {route.key === 'second' && (
                <SvgUri
                  uri={
                    isActive
                      ? 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Bricks%20White.svg'
                      : 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Bricks%20Black.svg'
                  }
                  resizeMode="contain"
                  style={{height: 22, width: 42}}
                  tintColor={isActive ? 'white' : 'black'}
                />
              )}
              {/* {route.key === 'third' && (
                <Image
                  source={{uri: 'rmc'}}
                  resizeMode="contain"
                  style={{height: 22, width: 22}}
                  tintColor={isActive ? 'white' : 'black'}
                />
              )} */}
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  return (
    <TabView
      navigationState={{index, routes}}
      renderScene={renderScene}
      renderTabBar={renderTabBar}
      onIndexChange={setIndex}
    />
  );
};

export default AllOrdersTab;
