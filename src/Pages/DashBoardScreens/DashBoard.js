import {View, Text, StatusBar} from 'react-native';
import React from 'react';
import {DashBoardTab} from '../../Stacks';


const DashBoard = () => {
  return (
    <>
      <StatusBar backgroundColor={'#fff'} barStyle="dark-content" />
      <DashBoardTab />
    </>
  );
};

export default DashBoard;
