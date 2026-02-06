import { ViewStyle } from 'react-native';
import { rf, spacing } from './responsive';

export type CardVariant = 'filled' | 'outlined' | 'elevated';

export const CardTheme: Record<CardVariant, ViewStyle> = {
    filled: {
        borderRadius: rf(16),
        padding: spacing.md,
        minHeight: rf(80),

    },

    outlined: {
        borderRadius: rf(16),
        padding: spacing.md,
        minHeight: rf(80),
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },

    elevated: {
        borderRadius: rf(16),
        padding: spacing.md,
        minHeight: rf(80),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: rf(8),
        elevation: 6,
    },
};
