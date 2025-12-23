import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import React from 'react';

import {SCREEN_WIDTH} from '../Utils/Dimensions';
import {useNavigation} from '@react-navigation/native';
import {SvgUri} from 'react-native-svg';
import {useSelector} from 'react-redux';
import {SafeAreaView} from 'react-native-safe-area-context';

const Header = props => {
  const {route} = props;
  const {userDetails, BranchesCount} = useSelector(state => state.Auth);
  const navigation = useNavigation();
  console.log(
    'profile userdetails data :: ',
    userDetails,
    userDetails?.['cognito:username'],
    userDetails?.name,
  );
  const getHeaderTitle = () => {
    switch (route?.name) {
      case 'placedorders':
        return 'Place Orders';
      case 'confirmedorders':
        return 'Confirmed';
      case 'dispatchorders':
        return 'Dispatch';
      case 'deliveredorders':
        return 'Delivered';
      case 'cancelledorders':
        return 'Cancelled';
      case 'placedbricksorders':
        return 'Place Orders';
      case 'confirmedbricksorders':
        return 'Confirmed';
      case 'dispatchbricksorders':
        return 'Dispatch';
      case 'deliveredbricksorders':
        return 'Delivered';
      case 'cancelledbricksorders':
        return 'Cancelled';
      case 'master':
        return 'Master';
          case 'recentTransactions':
        return 'RecentTransactions';
        case 'Paymentdue':
      return 'Payment Due';
       case 'PaymentRecieved':
      return 'Payment Recieved';
      case 'PaymentRecievedBrick':
      return 'Payment Recieved';
      case 'PaymentdueBrick':
        return 'Payment Due';

      default:
        return '';
    }
  };

  const handleNavigate = () => {
    if (
      [
        'placedorders',
        'confirmedorders',
        'dispatchorders',
        'deliveredorders',
        'cancelledorders',
        'placedbricksorders',
        'confirmedbricksorders',
        'dispatchbricksorders',
        'deliveredbricksorders',
        'cancelledbricksorders',
      ].includes(route?.name)
    ) {
      navigation.navigate('footer');
    } else {
      navigation.goBack();
    }
  };

  const styles = StyleSheet.create({
    headerContainer: {
      flexDirection: 'row',
      paddingHorizontal: 10,
      justifyContent: 'space-between',
      height: 70,
      width: SCREEN_WIDTH,
      alignItems: 'center',
      backgroundColor: '#FFFFFF',
    },

    headerText: {
      fontSize: 22,
      color: '#000000',
      textTransform: 'capitalize',
      fontWeight: 'bold',
      textAlign: 'center',
    },
    SmallText: {
      fontSize: 14,
      color: '#999999',
      textTransform: 'capitalize',
      fontWeight: '500',
      textAlign: 'center',
    },
    largeText: {
      fontSize: 18,
      color: '#333333',
      textTransform: 'capitalize',
      fontWeight: '500',
    },
  });

  return (
    <>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView edges={['top']} style={{backgroundColor: '#FFFFFF'}}>
        <View style={styles.headerContainer}>
          {['dashboard', 'myOrders', 'sales', 'vehicles', 'stocks'].includes(
            route?.name,
          ) && (
            <View style={{paddingHorizontal: 10}}>
              <Text style={styles.SmallText}>Welcome Back</Text>
              <Text style={styles.largeText}>
                {userDetails?.['cognito:username'] || userDetails?.name}
              </Text>
            </View>
          )}
          {!['dashboard', 'myOrders', 'sales', 'vehicles', 'stocks'].includes(
            route?.name,
          ) && (
            <View style={{flexDirection: 'row', gap: 10}}>
              <Pressable onPress={handleNavigate}>
                <SvgUri
                  uri={
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/back.svg'
                  }
                  height={26}
                  width={26}
                  resizeMode="contain"
                />
              </Pressable>
              <Text style={styles.largeText}>{getHeaderTitle(route)}</Text>
            </View>
          )}

          <View
            style={{
              flexDirection: 'row',
              gap: 25,
              paddingHorizontal: 10,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {/* <Pressable>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Calendar.svg'
              }
              style={{width: 24, height: 24}}
              resizeMode="contain"
            />
          </Pressable> */}
            <TouchableOpacity
              onPress={() => navigation.navigate('NotificationScreen')}>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/notification.svg'
                }
                style={{width: 24, height: 24}}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('profile')}>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/profilecircle.svg'
                }
                height={26}
                width={26}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </>
  );
};

export default Header;
