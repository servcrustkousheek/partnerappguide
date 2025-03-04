import {View, Text, StyleSheet, Image, StatusBar, Platform} from 'react-native';
import React, { useEffect } from 'react';
import {BRANDCOLOR, COLORS} from '../../Utils/Colors';
import {SCREEN_HEIGHT, SCREEN_WIDTH} from '../../Utils/Dimensions';
import SpInAppUpdates, { IAUUpdateKind } from 'sp-react-native-in-app-updates';
import DeviceInfo from 'react-native-device-info';
import { SvgUri } from 'react-native-svg';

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
        <SvgUri
          uri={"https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/verticallogo.svg"}
          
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
   
    paddingHorizontal: 20,
    fontWeight: 'semibold',
    lineHeight: 30,
    letterSpacing: 0.5,
    marginVertical:20
  },
});

export default SplashScreen;
