import { Dimensions, PixelRatio, Platform } from 'react-native';

// Current screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } =
    Dimensions.get('window');

// Base device (iPhone 11)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

/* ----------------------------------
   Responsive Width / Height
----------------------------------- */

export const wp = (percentage: number): number => {
    return Math.round((percentage * SCREEN_WIDTH) / 100);
};

export const hp = (percentage: number): number => {
    return Math.round((percentage * SCREEN_HEIGHT) / 100);
};

/* ----------------------------------
   Responsive Font Size
----------------------------------- */

export const rf = (baseFontSize: number): number => {
    const screenScale = SCREEN_WIDTH / BASE_WIDTH;

    // 🔥 This reacts to Accessibility → Font size
    const systemFontScale = PixelRatio.getFontScale();

    const newSize =
        baseFontSize * screenScale * systemFontScale;

    if (Platform.OS === 'ios') {
        return Math.round(
            PixelRatio.roundToNearestPixel(newSize)
        );
    }

    return Math.round(newSize);
};


/* ----------------------------------
   Font Size Multipliers
----------------------------------- */

export type FontSizeMultiplierKey =
    | 'small'
    | 'medium'
    | 'large'
    | 'xlarge';

export const fontSizeMultipliers: Record<
    FontSizeMultiplierKey,
    number
> = {
    small: 0.85,
    medium: 1,
    large: 1.15,
    xlarge: 1.3,
};


let currentFontScale: FontSizeMultiplierKey = 'medium';

export const setFontScale = (scale: FontSizeMultiplierKey) => {
    currentFontScale = scale;
};

export const getFontScaleMultiplier = () =>
    fontSizeMultipliers[currentFontScale];


export const fs = (size: number) => {
    const multiplier = getFontScaleMultiplier();
    return rf(size * multiplier);
};

/* ----------------------------------
   Spacing Scale
----------------------------------- */

export const spacing = {
    xs: fs(8),
    sm: fs(12),
    md: fs(16),
    lg: fs(24),
    xl: fs(32),
    xxl: fs(48),
} as const;

/* ----------------------------------
   Breakpoints
----------------------------------- */

export const breakpoints = {
    isSmallDevice: SCREEN_WIDTH < 375,
    isMediumDevice: SCREEN_WIDTH >= 375 && SCREEN_WIDTH < 768,
    isLargeDevice: SCREEN_WIDTH >= 768 && SCREEN_WIDTH < 1024,
    isExtraLargeDevice: SCREEN_WIDTH >= 1024,
};

/* ----------------------------------
   Grid Helpers
----------------------------------- */

export const getGridColumns = (): number => {
    if (SCREEN_WIDTH < 360) return 2;
    if (SCREEN_WIDTH < 768) return 3;
    if (SCREEN_WIDTH < 1024) return 4;
    return 5;
};

export const getGridItemWidth = (
    columns: number,
    spacingValue: number
): number => {
    const totalSpacing = spacingValue * (columns + 1);
    return (SCREEN_WIDTH - totalSpacing) / columns;
};

/* ----------------------------------
   Screen Export
----------------------------------- */

export const screenWidth = SCREEN_WIDTH;
export const screenHeight = SCREEN_HEIGHT;
