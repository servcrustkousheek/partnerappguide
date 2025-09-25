import {
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  View,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {SCREEN_HEIGHT, SCREEN_WIDTH} from '../../Utils/Dimensions';
import Toast from 'react-native-toast-message';
import {BRANDCOLOR} from '../../Utils/Colors';
import {GetDataRequest} from '../../Utils/APIKit';
// import {cognitoPool} from '../../Utils/cognito-pool';
import {signOut} from 'aws-amplify/auth';
import LinearGradient from 'react-native-linear-gradient';
import {handleApiError} from '../../ErrorScreens/HandleErrors';

const NotificationsScreen = ({navigation}) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  //   const handleApiError = async (error, customErrorMessage) => {
  //     if (error.response) {
  //       console.log("Error Response:", error.response.data);
  //       console.log("Status Code:", error.response.status);

  //       if (error.response.data.errorMesssge || error.response.data.errorMessage === "Not Authorized" || "NotAuthorized" || "Unauthorized") {
  //         Toast.show({
  //           type: 'error',
  //           text1: 'Not Authorized',
  //           text2: 'Please log in again.',
  //         });
  //         await logoutUser();
  //       } else {
  //         Toast.show({
  //           type: 'error',
  //           text1: 'Error',
  //           text2: error.response.data.errorMesssge || customErrorMessage,
  //         });
  //       }
  //     } else if (error.request) {
  //       console.log("No response received:", error.request);
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Network Error',
  //         text2: 'No response received from the server.',
  //       });
  //     } else {
  //       console.log("Error setting up the request:", error.message);
  //       Toast.show({
  //         type: 'error',
  //         text1: 'Request Error',
  //         text2: 'An error occurred while setting up the request.',
  //       });
  //     }
  //   };

  // const logoutUser = async () => {
  //   cognitoPool.getCurrentUser()?.signOut();
  //   setUser(null);
  //  // await AsyncStorage.clear();
  //  await AsyncStorage.removeItem( 'REFRESH_TOKEN')
  // };

  useEffect(() => {
    fetchNotifications();
  }, []);
  useEffect(() => {
    console.log('Notifications state updated:', notifications.length);
  }, [notifications]);

  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // If we can't go back, navigate to the Dashboard
      navigation.navigate('Dashboard');
    }
  };

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await GetDataRequest(
        'MobileAppNotifications/getAppNotifications',
        null,
        'default',
      );
      console.log('Raw Notification response:', JSON.stringify(response));
      console.log('Response status:', response.data);

      if (response && typeof response === 'object') {
        if (response.collection) {
          console.log('Notifications found:', response.collection.length);
          setNotifications(response.collection);
        } else if (
          response.status === 200 &&
          response.data &&
          response.data.collection
        ) {
          console.log(
            'Notifications found in data:',
            response.data.collection.length,
          );
          setNotifications(response.data.collection);
        } else {
          console.error(
            'Unexpected response structure:',
            JSON.stringify(response),
          );
          setNotifications([]);
          // cognitoPool.getCurrentUser().signOut();
          signOut();
          setUser(null);
          await AsyncStorage.removeItem('REFRESH_TOKEN');
          // await AsyncStorage.clear();
        }
      } else {
        console.error('Response is not an object:', typeof response);
        throw new Error('Unexpected response from server');
        setNotifications([]);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      console.error(error?.status);
      handleApiError(error, 'Error fetching notifications');
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const renderNotificationItem = ({item}) => (
    <View style={styles.notificationItem}>
      <Text style={styles.notificationTitle}>{item.notificationTitle}</Text>
      <Text style={styles.notificationText}>{item.message}</Text>
      <Text style={styles.timeAgo}>
        {new Date(item.createdAt).toLocaleString()}
      </Text>
    </View>
  );

  return (
    <View style={{flex: 1}}>
      <LinearGradient colors={['#FFFFFF', '#5372E7']} style={{flex: 1}}>
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.optionsView, {left: 3}]}
            onPress={handleGoBack}>
            <Image
              source={{
                uri: 'https://cdn-icons-png.flaticon.com/512/3114/3114883.png',
              }}
              style={styles.options}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <Text style={{fontSize: 20, color: 'black', fontWeight: 'bold'}}>
            Notification
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#2E8B57"
            style={styles.loader}
          />
        ) : notifications && notifications.length > 0 ? (
          <FlatList
            data={notifications}
            renderItem={renderNotificationItem}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={styles.notificationList}
          />
        ) : (
          <View style={styles.noNotificationsContainer}>
            <Text style={styles.noNotificationsText}>
              No notifications at the moment
            </Text>
          </View>
        )}
      </LinearGradient>
    </View>
  );
};

export default NotificationsScreen;

const styles = StyleSheet.create({
  header: {
    width: SCREEN_WIDTH,
    height: Platform.OS === 'ios' ? SCREEN_HEIGHT * 0.1 : SCREEN_HEIGHT * 0.15,
    backgroundColor: 'transparent',
    flexDirection: 'row',
    alignItems: Platform.OS === 'ios' ? 'flex-end' : 'center',
    justifyContent: 'center',
  },
  logo: {
    width: SCREEN_WIDTH * 0.47,
    height: SCREEN_HEIGHT * 0.035,
    marginBottom: 8,
    tintColor: '#FFF',
  },
  optionsView: {
    height: 45,
    width: 75,
    borderRadius: 50,
    justifyContent: 'center',
    // alignItems: "center",
    position: 'absolute',
    // backgroundColor: "red"
  },
  options: {
    height: 28,
    tintColor: 'black',
    width: 28,
    marginLeft: 15,
    // justifyContent:"center",
    // alignItems:"flex-end"
  },
  notificationList: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  notificationItem: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  notificationText: {
    fontSize: 14,
    color: '#333',
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: BRANDCOLOR,
    marginTop: 4,
  },
  timeAgo: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 17,
    textAlign: 'center',
    alignSelf: 'center',
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E8B57',
    marginBottom: 4,
  },

  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noNotificationsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noNotificationsText: {
    fontSize: 16,
    color: '#888',
  },
});
