import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import React from 'react';
import {SCREEN_WIDTH} from '../Utils/Dimensions';

const Container = props => {
  const {
    children,
    bgColor = 'transparent',
    height = 95,
    justifyContent = 'center',
    marginVertical = 5, // added here
    onPress,
    disabled = false,
  } = props;

  const styles = StyleSheet.create({
    container: {
      width: SCREEN_WIDTH / 1.08,
      backgroundColor: bgColor,
      height: height,
      marginVertical: marginVertical, // added here
      borderRadius: 12,
      justifyContent: justifyContent,
    },
  });

  return (
 
    <TouchableOpacity onPress={onPress} style={[styles.container]} disabled={disabled}>
                {children}
    </TouchableOpacity>
  );
};

export default Container;
