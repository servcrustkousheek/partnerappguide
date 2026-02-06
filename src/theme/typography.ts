import { TextStyle } from 'react-native';
import { fs } from './responsive';

export const FontFamily = {
    bold: 'Montserrat-Bold',
    semiBold: 'Montserrat-SemiBold',
    medium: 'Montserrat-Medium',
    regular: 'Montserrat-Regular',
} as const;

export const Typography = {

    h1_bold: {
        fontFamily: FontFamily.bold,
        fontSize: fs(36),
        lineHeight: fs(54),
    },
    h1_semiBold: {
        fontFamily: FontFamily.semiBold,
        fontSize: fs(36),
        lineHeight: fs(54),
    },
    h1_medium: {
        fontFamily: FontFamily.medium,
        fontSize: fs(36),
        lineHeight: fs(54),
    },
    h1_regular: {
        fontFamily: FontFamily.regular,
        fontSize: fs(36),
        lineHeight: fs(54),
    },
    h2_bold: {
        fontFamily: FontFamily.bold,
        fontSize: fs(30),
        lineHeight: fs(45),
    },
    h2_semiBold: {
        fontFamily: FontFamily.semiBold,
        fontSize: fs(30),
        lineHeight: fs(45),
    },
    h2_regular: {
        fontFamily: FontFamily.regular,
        fontSize: fs(30),
        lineHeight: fs(45),
    },
    h2_medium: {
        fontFamily: FontFamily.medium,
        fontSize: fs(30),
        lineHeight: fs(45),
    },

    h3_bold: {
        fontFamily: FontFamily.bold,
        fontSize: fs(24),
        lineHeight: fs(36),
    },
    h3_semiBold: {
        fontFamily: FontFamily.semiBold,
        fontSize: fs(24),
        lineHeight: fs(36),
    },
    h3_medium: {
        fontFamily: FontFamily.medium,
        fontSize: fs(24),
        lineHeight: fs(36),
    },
    h3_regular: {
        fontFamily: FontFamily.regular,
        fontSize: fs(24),
        lineHeight: fs(36),
    },
    h4_bold: {
        fontFamily: FontFamily.bold,
        fontSize: fs(20),
        lineHeight: fs(30),
    },
    h4_semiBold: {
        fontFamily: FontFamily.semiBold,
        fontSize: fs(20),
        lineHeight: fs(30),
    },
    h4_medium: {
        fontFamily: FontFamily.medium,
        fontSize: fs(20),
        lineHeight: fs(30),
    },
    h4_regular: {
        fontFamily: FontFamily.regular,
        fontSize: fs(20),
        lineHeight: fs(30),
    },
    h5_bold: {
        fontFamily: FontFamily.bold,
        fontSize: fs(18),
        lineHeight: fs(27),
    },
    h5_semiBold: {
        fontFamily: FontFamily.semiBold,
        fontSize: fs(18),
        lineHeight: fs(27),
    },
    h5_medium: {
        fontFamily: FontFamily.medium,
        fontSize: fs(18),
        lineHeight: fs(27),
    },
    h5_regular: {
        fontFamily: FontFamily.regular,
        fontSize: fs(18),
        lineHeight: fs(27),
    },
    body1_bold: {
        fontFamily: FontFamily.bold,
        fontSize: fs(16),
        lineHeight: fs(24),

    },
    body1_semiBold: {
        fontFamily: FontFamily.semiBold,
        fontSize: fs(16),
        lineHeight: fs(24),
    },
    body1_medium: {
        fontFamily: FontFamily.medium,
        fontSize: fs(16),
        lineHeight: fs(24),
    },
    body1_regular: {
        fontFamily: FontFamily.regular,
        fontSize: fs(16),
        lineHeight: fs(24),
    },
    body2_bold: {
        fontFamily: FontFamily.bold,
        fontSize: fs(14),
        lineHeight: fs(21),
    },
    body2_semiBold: {
        fontFamily: FontFamily.semiBold,
        fontSize: fs(14),
        lineHeight: fs(21),
    },
    body2_medium: {
        fontFamily: FontFamily.medium,
        fontSize: fs(14),
        lineHeight: fs(21),
    },
    body2_regular: {
        fontFamily: FontFamily.regular,
        fontSize: fs(14),
        lineHeight: fs(21),
    },
    body3_bold: {
        fontFamily: FontFamily.bold,
        fontSize: fs(12),
        lineHeight: fs(18),
    },
    body3_semiBold: {
        fontFamily: FontFamily.semiBold,
        fontSize: fs(12),
        lineHeight: fs(18),
    },
    body3_medium: {
        fontFamily: FontFamily.medium,
        fontSize: fs(12),
        lineHeight: fs(18),
    },
    body3_regular: {
        fontFamily: FontFamily.regular,
        fontSize: fs(12),
        lineHeight: fs(18),
    },
    caption_bold: {
        fontFamily: FontFamily.bold,
        fontSize: fs(10),
        lineHeight: fs(15),
    },
    caption_semiBold: {
        fontFamily: FontFamily.semiBold,
        fontSize: fs(10),
        lineHeight: fs(15),
    },
    caption_medium: {
        fontFamily: FontFamily.medium,
        fontSize: fs(10),
        lineHeight: fs(15),
    },
    caption_regular: {
        fontFamily: FontFamily.regular,
        fontSize: fs(10),
        lineHeight: fs(15),
    },
    caption2_bold: {
        fontFamily: FontFamily.bold,
        fontSize: fs(8),
        lineHeight: fs(12),
    },
    caption2_semiBold: {
        fontFamily: FontFamily.semiBold,
        fontSize: fs(8),
        lineHeight: fs(12),
    },
    caption2_medium: {
        fontFamily: FontFamily.medium,
        fontSize: fs(8),
        lineHeight: fs(12),
    },
    caption2_regular: {
        fontFamily: FontFamily.regular,
        fontSize: fs(8),
        lineHeight: fs(12),
    },

} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof Typography;
