import {
  View,
  Text,
  StatusBar,
  Image,
  StyleSheet,
  Pressable,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import React, {useState, useEffect, use} from 'react';
import {BRANDCOLOR, COLORS} from '../../Utils/Colors';
import {SCREEN_HEIGHT, SCREEN_WIDTH} from '../../Utils/Dimensions';
import {useNavigation} from '@react-navigation/native';
// import {cognitoPool} from '../../Utils/cognito-pool';
import {signOut} from 'aws-amplify/auth';
import {useDispatch, useSelector} from 'react-redux';
import {logoutSuccess} from '../../Redux/slices/AuthSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {SvgUri} from 'react-native-svg';
import {logoutDashboardall} from '../../Redux/slices/DashboardSlice';
import Loading from '../../Components/Loading';
import {fetchRewardsData} from '../../Redux/slices/ProfileSlice';

const Profile = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {userDetails} = useSelector(state => state.Auth);
  const RS = '\u20B9';
  const [userRole, setUserRole] = useState(null);
  const [showRewards, setShowRewards] = useState(false);
  const [loading, setLoading] = useState(false);

  const {rewardsData, rewardsError, rewardsLoaded} = useSelector(
    state => state.Profile,
  );

  console.log('rewardsData', rewardsData, rewardsError, rewardsLoaded);

  useEffect(() => {
    if (rewardsError) {
      console.log('rewardsError', rewardsError);
      Alert.alert(
        'Error',
        rewardsError?.error || 'Something went wrong. Please try again.',
        [{text: 'OK'}],
      );
    }
  }, [rewardsError]);

  useEffect(() => {
    if (userDetails && userDetails['custom:role']) {
      setUserRole(userDetails['custom:role']);
    }
  }, []);



  useEffect(() => {
    if (!userRole) return; 
    const isAdmin = userRole.toLowerCase() === 'admin';
    console.log('isAdmin', isAdmin, userRole.toLowerCase());

    if (isAdmin) {
      setShowRewards(false);
      setLoading(false);
      return;
    }

    dispatch(fetchRewardsData());
    setShowRewards(true);
  }, [userRole, dispatch]);

  return (
    <>
      {(loading || rewardsLoaded) && <Loading />}

      <StatusBar
        backgroundColor={BRANDCOLOR}
        barStyle={'light-content'}
        animated
      />
      <SafeAreaView>
        <TouchableOpacity
          style={styles.container}
          onPress={() => navigation.navigate('footer')}>
          <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/arrowbackwhite.svg'
            }
            height={28}
            width={28}
          />
        </TouchableOpacity>
      </SafeAreaView>

      <View style={styles.bottomsSheet}>
        <View style={styles.profile}>
          <View style={styles.profileImage}>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/profilecircle.svg'
              }
              height={100}
              width={100}
            />
          </View>
        </View>
        <View style={styles.namePlate}>
          <Text style={styles.nametext}>
            {userDetails?.['cognito:username']}
          </Text>
          <View style={styles.boxcontainer}>
            <Text style={styles.gamiltext}>{userDetails?.email}</Text>
          </View>
        </View>

        {showRewards && !rewardsLoaded && rewardsData && (
          <TouchableOpacity
            style={styles.rewardsContainer}
            onPress={() => {
              if (rewardsError) {
                Alert.alert(
                  'Error',
                  rewardsError?.error ||
                    'Something went wrong. Please try again.',
                  [{text: 'OK'}],
                );
                return;
              }
              navigation.navigate('Rewards');
            }}>
            <View style={styles.rewardBox}>
              <Text style={styles.rewardsvalue}>
                {RS} {rewardsData?.rewardJson?.totalRewards || '--'}
              </Text>

              <Text style={styles.rewardstext}>Total Rewards</Text>
            </View>
            <View style={styles.rewardBox}>
              <Text style={styles.rewardsvalue}>
                {rewardsData?.rewardJson?.totalOrders || '--'}
              </Text>

              <Text style={styles.rewardstext}>Total Orders</Text>
            </View>
            <View
              style={{
                alignSelf: 'center',
                justifyContent: 'center',
                marginBottom: 10,
              }}>
              <Text
                style={{color: 'white', fontSize: 50, paddingHorizontal: 10}}>
                {'\u2192'}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        {/* <View style={[styles.mpinContainer, { marginTop: 20 }]}>
          <View
            style={{
              flexDirection: 'row',
              gap: 10,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                height: 60,
                width: 60,
                borderWidth: 1,
                borderRadius: 30,
                borderColor: '#D6FA84',
              }}></View>
            <Text style={{ fontSize: 16, color: '#181818', fontWeight: '600' }}>
              Change MPIN
            </Text>
          </View>
          <Pressable>
            <Image
              source={{ uri: 'rightarrow' }}
              style={{ height: 24, width: 24 }}
              resizeMode="contain"
            />
          </Pressable>
        </View> */}
        <View style={[styles.mpinContainer]}>
          <View
            style={{
              flexDirection: 'row',
              gap: 10,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                height: 60,
                width: 60,
                borderWidth: 1.5,
                borderRadius: 30,
                borderColor: '#D6FA84',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/notification.svg'
                }
              />
            </View>
            <Text style={{fontSize: 16, color: '#181818', fontWeight: '600'}}>
              Master Settings
            </Text>
          </View>
          <Pressable onPress={() => navigation.navigate('master')}>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/arrow.svg'
              }
              height={26}
              width={26}
            />
          </Pressable>
        </View>

         <View style={[styles.mpinContainer]}>
          <View
            style={{
              flexDirection: 'row',
              gap: 10,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                height: 60,
                width: 60,
                borderWidth: 1.5,
                borderRadius: 30,
                borderColor: '#D6FA84',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/notification.svg'
                }
              />
            </View>
            <Text style={{fontSize: 16, color: '#181818', fontWeight: '600'}}>
              Report Hub
            </Text>
          </View>
          <Pressable onPress={() => navigation.navigate('reporthub')}>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/arrow.svg'
              }
              height={26}
              width={26}
            />
          </Pressable>
        </View>
        <View style={[styles.mpinContainer]}>
          <View
            style={{
              flexDirection: 'row',
              gap: 10,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                height: 60,
                width: 60,
                borderWidth: 1.5,
                borderRadius: 30,
                borderColor: '#F3DDDC',
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/logout.svg'
                }
              />
            </View>
            <Text style={{fontSize: 16, color: '#D67976', fontWeight: '600'}}>
              LogOut
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              Alert.alert(
                'Logout Confirmation',
                'Are you sure you want to log out?',
                [
                  {
                    text: 'Cancel',
                    style: 'cancel',
                  },
                  {
                    text: 'Logout',
                    onPress: async () => {
                      // cognitoPool.getCurrentUser().signOut();
                      // dispatch(logoutSuccess());
                      // dispatch(logoutDashboardall());
                      // //await AsyncStorage.clear();
                      // await AsyncStorage.removeItem('REFRESH_TOKEN');

                      await signOut();
                      await AsyncStorage.removeItem('REFRESH_TOKEN');
                      dispatch(logoutSuccess());
                      dispatch(logoutDashboardall());
                    },
                  },
                ],
              );
            }}>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/arrowred.svg'
              }
              height={32}
              width={32}
            />
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};
const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
  },
  icon: {
    width: 24,
    height: 24,
    tintColor: '#ffffff',
  },
  bottomsSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    height: SCREEN_HEIGHT / 1.3,
    backgroundColor: '#ffffff',
    borderTopStartRadius: 20,
    borderTopRightRadius: 20,
  },
  profile: {
    position: 'absolute',
    top: '-12%',
    width: 144,
    height: 144,
    borderRadius: 72,
    backgroundColor: '#FFFFFF',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: 'gray',
    // shadowColor: '#88888821',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#D1DFC3',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
  },
  namePlate: {
    marginTop: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nametext: {
    fontSize: 24,
    fontWeight: '700',
    color: '#064E3A',
    marginBottom: 8,
  },
  boxcontainer: {
    height: 40,
    paddingHorizontal: 25,
    borderRadius: 20,
    backgroundColor: '#EAFDC0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gamiltext: {
    fontSize: 14,
    fontWeight: '500',
    color: '#181818',
  },
  rewardsContainer: {
    paddingHorizontal: 16,
    width: SCREEN_WIDTH / 1.12,
    backgroundColor: '#ffffff',
    borderRadius: 20,

    marginTop: 20,
    borderWidth: 0.5,
    borderColor: '#D9D9D9',

    paddingVertical: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 10,
    backgroundColor: BRANDCOLOR,
  },
  rewardstext: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    color: 'white',
    marginTop: 5,
  },
  rewardsvalue: {
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
    color: 'white',
  },
  mpinContainer: {
    paddingHorizontal: 5,
    width: SCREEN_WIDTH / 1.12,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 10,
  },
});

export default Profile;
