import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { CustomTextProps } from './types';
import { Typography } from '../theme/typography';

const AppText = ({
  variant = 'body1_regular',
  style,
  children,
  ...props
}: CustomTextProps) => {
  return (
    <Text
      {...props}
      style={[Typography[variant], style]}
      maxFontSizeMultiplier={1}
      
    //   allowFontScaling={false}
    >
      {children}
    </Text>
  );
};

export default AppText;
