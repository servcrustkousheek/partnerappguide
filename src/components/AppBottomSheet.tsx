import React, { forwardRef, useCallback, ReactNode } from 'react';
import { StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { ScrollView } from 'react-native-gesture-handler';
import { AppBottomSheetProps } from './types';

export type AppBottomSheetRef = BottomSheetModal;

const AppBottomSheet = forwardRef<AppBottomSheetRef, AppBottomSheetProps>(
  ({ children, snapPoints = ['50%'], onClose }, ref) => {
    const handleSheetChanges = useCallback(
      (index: number) => {
        console.log('BottomSheet index:', index);
        if (index === -1) {
          onClose?.();
        }
      },
      [onClose],
    );

    return (
      <BottomSheetModal
        ref={ref}
        index={0}
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        handleIndicatorStyle={{ display: 'none' }}
        handleComponent={() => (
          <View style={{ backgroundColor: 'blue', height: 50 }}>
            <Text style={{ color: 'white', textAlign: 'center', padding: 10 }}>
              Custom Header
            </Text>
          </View>
        )}
        backdropComponent={props => (
          <BottomSheetBackdrop
            {...props}
            opacity={0.5}
            disappearsOnIndex={-1}
            appearsOnIndex={0}
          />
        )}
        onChange={handleSheetChanges}
      >
        {/* Header */}

        {/* Content */}
        <BottomSheetView style={styles.contentContainer}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </BottomSheetView>
      </BottomSheetModal>
    );
  },
);

export default AppBottomSheet;

const styles = StyleSheet.create({
  /** Main content wrapper */
  contentContainer: {
    // paddingHorizontal: 16,
    // paddingBottom: 24,
  },

  /** Header container */
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    // paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB', // light gray
  },

  /** Close button */
  closeButton: {
    height: 36,
    width: 36,
    borderRadius: 18,
    backgroundColor: '#111827', // dark gray
    justifyContent: 'center',
    alignItems: 'center',
  },

  /** Close icon text */
  closeText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
    lineHeight: 20,
  },

  /** Optional drag indicator */
  dragIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: 8,
  },
});
