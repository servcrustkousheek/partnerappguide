import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import React from 'react';
import {SCREEN_WIDTH} from '../Utils/Dimensions';

const Container = props => {
  const {
    children,
    bgColor = 'transparent',
    height = 95,
    justifyContent = 'center',
    onPress,
  } = props;

  const styles = StyleSheet.create({
    container: {
      width: SCREEN_WIDTH / 1.08,
      backgroundColor: bgColor,
      height: height,
      borderRadius: 12,
      justifyContent: justifyContent,
    },
  });

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {children}
    </TouchableOpacity>
  );
};

export default Container;
