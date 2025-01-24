import {View, Text, ImageBackground} from 'react-native';
import React from 'react';
import Button from '../../Components/Button';

const DashAggregates = () => {
  return (
    <>
      <ImageBackground
        source={{uri: 'aggregates'}}
        style={{width: '100%', height: '100%'}}
        resizeMode="stretch">
        <Text>Dashboard</Text>
      </ImageBackground>
    </>
  );
};

export default DashAggregates;
