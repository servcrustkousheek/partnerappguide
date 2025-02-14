import { View, Text, StyleSheet, Pressable } from 'react-native';
import React from 'react';
import { SCREEN_WIDTH } from '../Utils/Dimensions';
import { TouchableOpacity } from 'react-native-gesture-handler';

const Card = props => {
  const {
    children,
    bgColor = 'transparent',
    height = 132,
    marginBottom = 15, //added here
    onPress,
    justifyContent = 'center',
    alignItems = 'Center',
    disabled = false,
    width = SCREEN_WIDTH / 2.5,
  } = props;

  const styles = StyleSheet.create({
    card: {
      backgroundColor: bgColor,
      height: height,
      width: width, // ADD
      borderRadius: 12,
      borderWidth: 2,
      marginBottom: marginBottom, //added here
      borderColor: '#FFFFFF6E',
      justifyContent: justifyContent,
      alignItems: alignItems,
    },
  });

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} disabled={disabled}>
      {children}
    </TouchableOpacity>
  );
};

export default Card;