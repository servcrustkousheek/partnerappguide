import {View, Text, StyleSheet} from 'react-native';
import React from 'react';
import {SCREEN_WIDTH} from '../Utils/Dimensions';

const Container = props => {
  const {children, bgColor = 'transparent', height = 95} = props;

  const styles = StyleSheet.create({
    container: {
      width: SCREEN_WIDTH / 1.08,
      backgroundColor: bgColor,
      height: height,
      borderRadius: 12,
      marginVertical:5,
    },
  });

  return <View style={styles.container}>{children}</View>;
};

export default Container;
