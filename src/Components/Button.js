import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import React from 'react';
import {SCREEN_WIDTH} from '../Utils/Dimensions';

const Button = props => {
  const {
    children,
    bgColor = 'transparent',
    onPress,
    height = 75,
    width = SCREEN_WIDTH / 2.5,
    borderColor = 'transparent',
    borderWidth = 0,
    borderRadius =12,
  } = props;
  const styles = StyleSheet.create({
    button: {
      backgroundColor: bgColor,
      height: height,
      width,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 12,
      borderColor: borderColor,
      borderWidth: borderWidth,
      borderRadius : borderRadius,
    },
  });
  return (
    <TouchableOpacity onPress={onPress} style={styles.button}>
      {children}
    </TouchableOpacity>
  );
};

export default Button;
