import { View, ViewProps } from 'react-native';
import { CardTheme } from '../theme/card';
import { AppCardProps } from './types';

export const AppCard = ({
  variant = 'filled',
  style,
  children,
  ...props
}: AppCardProps) => {
  return (
    <View {...props} style={[CardTheme[variant], style]}>
      {children}
    </View>
  );
};
