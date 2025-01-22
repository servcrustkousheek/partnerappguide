import {View, Text, StyleSheet, Image, StatusBar} from 'react-native';
import React from 'react';
import {BRANDCOLOR, COLORS} from '../../Utils/Colors';
import {SCREEN_HEIGHT, SCREEN_WIDTH} from '../../Utils/Dimensions';

const SplashScreen = () => {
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
