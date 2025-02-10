import React, {useEffect} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {SvgUri} from 'react-native-svg';
import {useNavigation} from '@react-navigation/native';
import {useBottomSheetModal} from '@gorhom/bottom-sheet';
import {useDispatch} from 'react-redux';
import {DismissBottomSheet} from '../Redux/slices/SalesSlice';
import {DismissBottomSheet as DismissBottomSheetBricks} from '../Redux/slices/BricksSalesSlice';

const SuccessPage = ({
  title,
  message,
  iconUri,
  navigateTo,
  paramName,
  displayTime = 2000, // Default: 2000ms
}) => {
  const navigation = useNavigation();
  const {dismissAll} = useBottomSheetModal();
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (navigateTo) {
        if (paramName) {
          navigation.navigate(navigateTo, {name: paramName});
          dismissAll();
        } else {
          navigation.navigate(navigateTo);
          dismissAll();
        }
      } else {
        dismissAll(); // Dismiss all bottom sheets if no navigation is required
        dispatch(DismissBottomSheet(true));
        dispatch(DismissBottomSheetBricks(true)); // Dismiss Sales bottom sheet as well as Bricks Sales bottom sheet if present
      }
    }, displayTime);

    return () => clearTimeout(timer); // Cleanup timeout
  }, [navigateTo, paramName, displayTime, dismissAll, navigation]);

  return (
    <View style={styles.modalContent}>
      {iconUri && <SvgUri uri={iconUri} width={120} height={120} />}
      <Text style={styles.successText}>{title}</Text>
      <Text style={styles.successSmallText}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  modalContent: {
    padding: 50,
    borderRadius: 10,
    alignItems: 'center',
  },
  successText: {
    fontSize: 16,
    color: '#000',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 16,
  },
  successSmallText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '400',
    textAlign: 'center',
    marginTop: 5,
  },
});

export default SuccessPage;
