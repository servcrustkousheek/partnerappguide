// import AsyncStorage from '@react-native-community/async-storage';
import messaging from "@react-native-firebase/messaging";
import { Alert } from "react-native";
import Toast from "react-native-toast-message";

export async function requestUserPermission() {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    return getFCMToken();
  } else {
    return null;
  }
}

export const getFCMToken = async () => {
  try {
    let token = null;
    if (!token) {
      try {
        
        const APNSToken=await messaging().registerDeviceForRemoteMessages()
        const APNTokenIOS=await messaging().getAPNSToken();
        const FcmToken = await messaging().getToken();
        console.log(APNTokenIOS,"hello")
        if (FcmToken) {
          token = FcmToken;
          // await AsyncStorage.setItem('FCM_TOKEN', FcmToken);
        }
      } catch (e) {
        console.error(e, "Error Occucrred");
      }
    }
    return token;
  } catch (err) {
    console.error(JSON.stringify(err), "TRY CATCH BLOCK APIKIT ERROR");
  }
};

export const notificationListner = async () => {
  messaging().onNotificationOpenedApp((remoteMessage) => {
    console.warn(
      "Notification caused app to open from background state:",
      remoteMessage.notification
    );
  });
  messaging().onMessage(async (remoteMessage) => {
    console.warn(
      "Notification caused app to open from Foreground state:",
      remoteMessage.notification
    );
    Toast.show({
      type: "success",
      text1: remoteMessage.notification?.title,
      text2: remoteMessage.notification?.body,
    });
  });
};
