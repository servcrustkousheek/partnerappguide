import { View, Text, StatusBar, Image, StyleSheet, Pressable, TouchableOpacity, Alert, SafeAreaView, } from 'react-native';
import React, { useState, useEffect } from 'react';
import { BRANDCOLOR, COLORS } from '../../Utils/Colors';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../Utils/Dimensions';
import { useNavigation } from '@react-navigation/native';
import { cognitoPool } from '../../Utils/cognito-pool';
import { useDispatch, useSelector } from 'react-redux';
import { logoutSuccess } from '../../Redux/slices/AuthSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SvgUri } from 'react-native-svg';
import { logoutDashboardall } from '../../Redux/slices/DashboardSlice';
import { GetDataRequest } from '../../Utils/APIKit';
import { handleApiError } from '../../ErrorScreens/HandleErrors';
import Loading from '../../Components/Loading';


const Profile = () => {
  // const { rewardShow, rewardsData } = useSelector(state => state.Profile);
  const { userDetails, BranchesCount } = useSelector(state => state.Auth);

  const [userRole, setUserRole] = useState(null);
  const [showRewards, setShowRewards] = useState(false);
  const [rewards, setRewards] = useState({});
  const [loading,setLoading]= useState(false);


  console.log("userdetails1020", userDetails);

  // useEffect(() => {
  //   setUserRole(userDetails["custom:role"]);
  // }, [])

  useEffect(() => {
    if (userDetails && userDetails["custom:role"]) {
      setUserRole(userDetails["custom:role"]);
    }
  }, []);

  console.log("role of the user", userRole);

  const navigation = useNavigation();
  const dispatch = useDispatch();




  const fetchRewards = async () => {
    setLoading(true);

    if (!userRole) return setLoading(false); // Ensure userRole is available before calling the API
    // Only fetch rewards if showRewards is true (non-admin users)
    // Only fetch rewards if user is NOT an admin
    const isAdmin = userRole?.toLowerCase() === 'admin';
    if (isAdmin) {
      console.log("fetchdata", userRole)
      setShowRewards(false);
      setLoading(false)
      return;
    }

    try {
      const res = await GetDataRequest(
        'dashBoard/operatorRewardsForDashBoard',
        null,
        'default',
      );
      if (res && (res.status === 200 || res.status === 201)) {
        console.log('Rewards data:', res.data);
        if (res.data && res.data.operatorRewardsJson) {
          setRewards(res.data.operatorRewardsJson);
          setShowRewards(true);
          console.log("json data:", res.data.operatorRewardsJson)
          console.log("datain the api", showRewards)
          console.log("res", res)
        }
      }
    } catch (err) {
      console.error('Rewards data error:', err);

      handleApiError(err, 'Error fetching rewards data');
    } finally{
      setLoading(false);
    }
  };

  console.log("datain the apiout", rewards)

  // // Only add fetchRewards to apiCalls if user is not an admin
  // const isAdmin = userRole?.toLowerCase() === 'admin';
  // if (!isAdmin) {
  //   console.log("fetchdata1", userRole)
  //   fetchRewards();
  // }

  // Run fetchRewards when component mounts
  // useEffect(() => {
  //   fetchRewards();
  // }, []);
  // Run fetchRewards only when userRole is available
  useEffect(() => {
    if (userRole) {
      fetchRewards();
    }
  }, [userRole]); // Depend on userRole so it runs after it's set

  console.log("showrewards", showRewards);
  console.log("datain the api", rewards)

  return (
    <>
    {loading&& <Loading/>}
      <StatusBar
        backgroundColor={BRANDCOLOR}
        barStyle={'light-content'}
        animated
      />
       <SafeAreaView>
      <Pressable
        style={styles.container}
        onPress={() => navigation.navigate('footer')}>
        <SvgUri
          uri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/arrowbackwhite.svg'
          }
          height={28}
          width={28}
        />
      </Pressable>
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
          <Text style={styles.nametext}>{userDetails?.["cognito:username"]}</Text>
          <View style={styles.boxcontainer}>
            <Text style={styles.gamiltext}>{userDetails?.email}</Text>
          </View>
        </View>
        {showRewards && <View style={styles.rewardsContainer}>
          <View style={styles.rewardBox}>
            <Text
              style={{
                fontSize: 20,
                color: '#181818',
                fontWeight: '600',
                textAlign: 'center',
              }}>
              {/* {rewardsData?.totalReferralEarningsPoints
              } */}
              {Math.round(rewards?.totalReferralEarningsAmount)}


            </Text>

            <Text style={styles.rewardstext}>Total Rewards</Text>
          </View>
          <View style={styles.rewardBox}>
            <Text
              style={{
                fontSize: 20,
                color: '#181818',
                fontWeight: '600',
                textAlign: 'center',
              }}>
              --
            </Text>

            <Text style={styles.rewardstext}>Total Orders</Text>
          </View>
        </View>}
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
            <Text style={{ fontSize: 16, color: '#181818', fontWeight: '600' }}>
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
            <Text style={{ fontSize: 16, color: '#D67976', fontWeight: '600' }}>
              LogOut
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              Alert.alert(
                "Logout Confirmation",
                "Are you sure you want to log out?",
                [
                  {
                    text: "Cancel",
                    style: "cancel"
                  },
                  {
                    text: "Logout",
                    onPress: async () => {
                      cognitoPool.getCurrentUser().signOut();
                      dispatch(logoutSuccess());
                      dispatch(logoutDashboardall());
                      //await AsyncStorage.clear();
                      await AsyncStorage.removeItem( 'REFRESH_TOKEN')
                    }
                  }
                ]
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
    justifyContent: "center",
    alignItems: "center"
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

    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 10,
  },
  rewardstext: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2C4364',
    marginBottom: 8,
    textAlign: 'center',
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