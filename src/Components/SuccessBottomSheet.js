// import React, {useEffect} from 'react';
// import {View, Text, StyleSheet} from 'react-native';
// import {SvgUri} from 'react-native-svg';
// import {useNavigation} from '@react-navigation/native';
// import {BottomSheetModal, useBottomSheetModal} from '@gorhom/bottom-sheet';

// const SuccessModal = ({
//   ref,
//   title,
//   message,
//   iconUri,
//   navigateTo,
//   paramName,
//   displayTime = 2000, // Time in milliseconds (default: 2000ms)
// }) => {
//   // const navigation = useNavigation();
//   // const {dismiss, dismissAll} = useBottomSheetModal();

//   // useEffect(() => {
//   //   const timer = setTimeout(() => {
//   //     navigation.navigate(navigateTo, {name: paramName}); // Navigate to the desired screen
//   //   }, displayTime);

//   //   return () => clearTimeout(timer); // Clean up timeout
//   // }, []);

//   return (
//     <BottomSheetModal
//       ref={ref}
//       index={0} // 0: open (default)
//       snapPoints={['40%']} // Adjust this value for the bottom sheet height
//       enablePanDownToClose={false} // Disable drag to close
//       backdropComponent={null} // No backdrop
//     >
//       <View style={styles.modalContent}>
//         {iconUri && <SvgUri uri={iconUri} width={120} height={120} />}
//         <Text style={styles.successText}>{title}</Text>
//         <Text style={styles.successSmallText}>{message}</Text>
//       </View>
//     </BottomSheetModal>
//   );
// };

// const styles = StyleSheet.create({
//   modalContent: {
//     backgroundColor: '#fff',
//     padding: 50,
//     borderRadius: 10,
//     alignItems: 'center',
//     width: 300,
//   },
//   successText: {
//     fontSize: 16,
//     color: '#000',
//     fontWeight: 'bold',
//     textAlign: 'center',
//     marginTop: 10,
//   },
//   successSmallText: {
//     fontSize: 14,
//     color: '#000',
//     fontWeight: '400',
//     textAlign: 'center',
//     marginTop: 5,
//   },
// });

// export default SuccessModal;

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
} from '@gorhom/bottom-sheet';

const SuccessBottomSheet = forwardRef(
  ({children, snapPoints = ['50%']}, ref) => {
    // Handle sheet changes
    const handleSheetChanges = useCallback(index => {
      console.log('BottomSheetModal index:', index);
    }, []);

    const animationConfigs = useBottomSheetSpringConfigs({
      damping: 80,
      overshootClamping: true,
      restDisplacementThreshold: 0.1,
      restSpeedThreshold: 0.1,
      stiffness: 500,
    });

    return (
      <BottomSheetModal
        ref={ref}
        index={0} // Starts closed
        snapPoints={snapPoints}
        onChange={handleSheetChanges}
        animationConfigs={animationConfigs}
        enablePanDownToClose={false} // Disable drag to close
        stackBehavior="switch"
        enableDynamicSizing={false}
        backdropComponent={props => (
          <BottomSheetBackdrop
            {...props}
            opacity={0.5}
            disappearsOnIndex={-1}
            appearsOnIndex={0}
          />
        )}>
        {/* BottomSheet Content */}

        <BottomSheetView style={styles.contentContainer}>
          {children}
        </BottomSheetView>
      </BottomSheetModal>
    );
  },
);

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    padding: 18,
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

export default SuccessBottomSheet;
