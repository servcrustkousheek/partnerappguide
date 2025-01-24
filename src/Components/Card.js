import {View, Text, StyleSheet, Pressable} from 'react-native';
import React from 'react';
import {SCREEN_WIDTH} from '../Utils/Dimensions';

const Card = props => {
  const {children, bgColor = 'transparent', height = 132, onPress} = props;

  const styles = StyleSheet.create({
    card: {
      backgroundColor: bgColor,
      height: height,
      width: SCREEN_WIDTH / 2.5,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: '#FFFFFF6E',
    },
  });

  return (
    <Pressable style={styles.card} onPress={onPress}>
      {children}
    </Pressable>
  );
};

export default Card;
