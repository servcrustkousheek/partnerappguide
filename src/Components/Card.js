import { View, Text, StyleSheet, Pressable, TouchableOpacity } from 'react-native';
import React from 'react';
import { SCREEN_WIDTH } from '../Utils/Dimensions';


const Card = props => {
  const {
    children,
    bgColor = 'transparent',
    height = 132,
    marginBottom = 15, //added here
    onPress,
    justifyContent = 'center',
    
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
      
    },
  });

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} disabled={disabled}>
      {children}
    </TouchableOpacity>
  );
};

export default Card;