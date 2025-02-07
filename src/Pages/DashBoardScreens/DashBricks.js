import {View, Text, ImageBackground} from 'react-native';
import React from 'react';

const DashBricks = () => {
  return (
    <ImageBackground
      source={{uri: 'bricksbg'}}
      style={{width: '100%', height: '100%'}}
      resizeMode="stretch">
      <Text>bricks Dashboard</Text>
    </ImageBackground>
  );
};

export default DashBricks;
