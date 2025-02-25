import {View, Text, StyleSheet, Image, StatusBar, Platform} from 'react-native';
import React, { useEffect } from 'react';
import {BRANDCOLOR, COLORS} from '../../Utils/Colors';
import {SCREEN_HEIGHT, SCREEN_WIDTH} from '../../Utils/Dimensions';
import SpInAppUpdates, { IAUUpdateKind } from 'sp-react-native-in-app-updates';
import DeviceInfo from 'react-native-device-info';

const SplashScreen = () => {
  const appVersion = DeviceInfo.getVersion();

  useEffect(() => {
    const inAppUpdates = new SpInAppUpdates(false);
    inAppUpdates
      .checkNeedsUpdate({ curVersion: appVersion })
      .then((result) => {
        if (result.shouldUpdate) {
          let updateOptions = {};
          if (Platform.OS === 'android') {
            updateOptions = {
              updateType: IAUUpdateKind.IMMEDIATE,
            };
          }
          inAppUpdates.startUpdate(updateOptions);
          // inAppUpdates.addStatusUpdateListener(listener);
        }
      })
      .catch((error) => {
        console.log('Error', error);
      });
  }, [appVersion]);
  return (
    <>
      <StatusBar backgroundColor={BRANDCOLOR} barStyle="light-content" />
      <View style={[styles.container]}>
        <Image
          source={{uri: 'brand_logo'}}
          style={{height: SCREEN_HEIGHT / 3, width: SCREEN_WIDTH / 1.5}}
          resizeMode="contain"
        />
        <Text style={[styles.textFont]}>Partner</Text>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    height: '100%',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: BRANDCOLOR,
  },
  textFont: {
    fontSize: 20,
    color: COLORS.white,
    textAlign: 'center',
    position: 'absolute',
    bottom: SCREEN_HEIGHT / 6,
    paddingHorizontal: 20,
    fontWeight: 'semibold',
    lineHeight: 30,
    letterSpacing: 0.5,
  },
});

export default SplashScreen;
