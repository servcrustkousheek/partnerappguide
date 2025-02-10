import React, {forwardRef, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  useBottomSheetModal,
  useBottomSheetSpringConfigs,
  useBottomSheetTimingConfigs,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import {Easing} from 'react-native-reanimated';
import {ScrollView} from 'react-native-gesture-handler';

const CustomBottomSheetModal = forwardRef(
  ({children, snapPoints = ['70%']}, ref) => {
    // Handle sheet changes
    const handleSheetChanges = useCallback(index => {
      console.log('BottomSheetModal index:', index);
    }, []);

    return (
      <BottomSheetModal
        ref={ref}
        index={0} // Starts closed
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        backdropComponent={props => (
          <BottomSheetBackdrop
            {...props}
            opacity={0.5}
            disappearsOnIndex={-1}
            appearsOnIndex={0}
          />
        )}
        onChange={handleSheetChanges}>
        {/* Custom Header with Centered Close Button */}

        {/* BottomSheet Content */}

        <BottomSheetView style={styles.contentContainer}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </BottomSheetView>
      </BottomSheetModal>
    );
  },
);

const styles = StyleSheet.create({
  contentContainer: {
    padding: 8,
  },

  header: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },

  closeButton: {
    height: 50,
    width: 50,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    position: 'absolute',
    marginBottom: 5,
  },

  closeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
});

export default CustomBottomSheetModal;
