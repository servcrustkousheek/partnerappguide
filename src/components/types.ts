import { StyleProp, TextStyle, ViewStyle } from "react-native";
import { TypographyVariant } from "../theme/typography";
import { CardVariant } from "../theme/card";
import { ButtonVariant } from "../theme/buttonTheme";
import { ReactNode } from "react";

export type CustomTextProps = {
    variant?: TypographyVariant;
    color?: string;
    style?: TextStyle | TextStyle[];
    children: React.ReactNode;
}

export type AppCardProps = {
    variant?: CardVariant;
    style?: any;
    children: React.ReactNode;
}

export interface AppButtonProps {
    variant?: ButtonVariant;
    children: ReactNode;
    loading?: boolean;
    style?: StyleProp<ViewStyle>;
    disabled?: boolean;
    onPress?: () => void;
}

export interface ButtonStyle {
    container: ViewStyle;
    content: ViewStyle;

}

export type CalendarType = 'single' | 'range';

export interface DateRange {
    startDate?: string;
    endDate?: string;
}

export interface CalendarModalProps {
    visible: boolean;
    type: CalendarType;

    selectedDate?: string;
    selectedRange?: DateRange;

    disableTill?: string;   // YYYY-MM-DD
    disableAfter?: string;  // YYYY-MM-DD

    onSelect?: (date: string) => void;        // single
    onApply?: (range: DateRange) => void;     // range
    onClose: () => void;
}
export interface AppBottomSheetProps {
    children: ReactNode;
    snapPoints?: (string | number)[];
    enableScroll?: boolean;
    showCloseButton?: boolean;
    onClose?: () => void;
}