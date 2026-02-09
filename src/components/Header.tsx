import React from 'react';
import { View, StyleSheet, ViewStyle, StatusBar } from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface HeaderProps {
  children: React.ReactNode;
  colors?: string[]; // gradient colors
  style?: ViewStyle;
  height?: number; // optional custom header height
}

const Header: React.FC<HeaderProps> = ({
  children,
  colors = ['#2563eb', '#3b82f6'], // default blue gradient
  style,
}) => {
  const insets = useSafeAreaInsets(); // get status bar height

  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }} // horizontal gradient (optional: adjust as needed)
      style={[styles.gradient, { paddingTop: insets.top }, style]}
    >
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      {children}
    </LinearGradient>
  );
};

export default Header;

const styles = StyleSheet.create({
  gradient: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
