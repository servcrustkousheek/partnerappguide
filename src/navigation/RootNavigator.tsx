import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { Colors } from '../theme/colors';
import BottomTabs from './BottomTabs';

const RootNavigator = () => {
  return (
    <View style={{ flex: 1, backgroundColor: Colors.primary[50] }}>
      <BottomTabs />
    </View>
  );
};

export default RootNavigator;
