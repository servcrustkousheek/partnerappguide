import { ViewStyle, TextStyle } from 'react-native';
import { Colors } from './colors';
import { fs, spacing, rf } from './responsive';
import { ButtonStyle } from '../components/types';

export type ButtonVariant = 'filled' | 'outline' | 'ghost';


export const ButtonTheme: Record<ButtonVariant, ButtonStyle> = {
    filled: {
        container: {
            backgroundColor: Colors.primary[500],
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.md,
            borderRadius: rf(12),
            alignItems: 'center',
            justifyContent: 'center',
        },
        content: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.sm,
        },

    },

    outline: {
        container: {
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.md,
            borderRadius: rf(12),
            borderWidth: 1,
            borderColor: "#E5E7EB",
            alignItems: 'center',
            justifyContent: 'center',
        },
        content: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.sm,
        },

    },

    ghost: {
        container: {
            backgroundColor: "#E5E7EB",
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.md,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: rf(12),
        },
        content: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.xs,
        },

    },
};
