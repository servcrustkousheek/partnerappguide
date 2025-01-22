import {View, Text, TouchableOpacity} from 'react-native';
import React from 'react';

const CustomButton = ({children, onPress}) => {
  return (
    <TouchableOpacity
      style={{top: -15, alignItems: 'center', justifyContent: 'center'}}
      onPress={onPress}>
      <View>{children}</View>
    </TouchableOpacity>
  );
};

export default CustomButton;
