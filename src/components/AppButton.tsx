// components/AppButton/index.tsx
import React from 'react';
import {
  TouchableOpacity,
  View,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { AppButtonProps } from './types';
import { ButtonTheme } from '../theme/buttonTheme';
import { fs, spacing } from '../theme/responsive';

const AppButton = ({
  variant = 'outline',
  children,
  style,
  disabled,
  loading,
  onPress,
}: AppButtonProps) => {
  const theme = ButtonTheme[variant];

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled}
      style={[theme.container, disabled && styles.disabled, style]}
    >
      {loading ? (
        <>
          <ActivityIndicator size={fs(24)} color={'#fff'} />
        </>
      ) : (
        <View style={styles.content}>{children}</View>
      )}
    </TouchableOpacity>
  );
};

export default AppButton;

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row', // icon + text
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs, // auto spacing between icon & text
  },
  disabled: {
    opacity: 0.6,
  },
});
