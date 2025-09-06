import {View, Text, StyleSheet, ActivityIndicator} from 'react-native';
import React, {useRef, useState} from 'react';
import Button from '../../../../Components/Button';
import {SCREEN_WIDTH} from '../../../../Utils/Dimensions';
import {useDispatch, useSelector} from 'react-redux';
import {useBottomSheetModal} from '@gorhom/bottom-sheet';
import {UpdatePaymentStatus} from '../../../../Redux/slices/BricksSalesSlice';
import SuccessBottomSheet from '../../../../Components/SuccessBottomSheet';
import SuccessPage from '../../../../Components/SuccessPage';

const PaymentStatusUpdate = () => {
  const {SingleOrderDetails} = useSelector(state => state.Bricks);
  const {dismiss, dismissAll} = useBottomSheetModal();
  const [paymentLoad, setPaymentLoad] = useState(false);
  const SuccessBottomSheetRef = useRef(null);
  const dispatch = useDispatch();

  const handleUpdatePaymentStatus = async () => {
    setPaymentLoad(true);
    try {
      const response = await dispatch(
        UpdatePaymentStatus(
          '/orders/updatePaymentStatus',
          {
            ...SingleOrderDetails,
            paymentStatus: 'PAID',
            paymentMode: 'PAYONDELIVERY',
          },
          'default',
        ),
      );

      if (response?.status === 'SUCCESS') {
        setPaymentLoad(false);

        SuccessBottomSheetRef.current?.present();
      } else {
        console.log('Failed to confirm order');
        setPaymentLoad(false);
      }
    } catch (error) {
      setPaymentLoad(false);
    } finally {
      setPaymentLoad(false);
    }
  };
  const handleCancel = () => {
    dismiss();
  };

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.largeText}>Payment Status Update</Text>
      </View>
      <View style={{alignSelf: 'center', marginTop: 10}}>
        <Button
          bgColor={'#0A858F'}
          height={46}
          width={SCREEN_WIDTH / 1.2}
          onPress={handleUpdatePaymentStatus} disabled={paymentLoad}>
          {paymentLoad ? (
            <ActivityIndicator size={24} color={'#fff'} />
          ) : (
            <Text style={styles.innerText}>Confirm</Text>
          )}
        </Button>
      </View>
      <View style={{alignSelf: 'center', marginTop: 10}}>
        <Button
          bgColor={'#fff'}
          height={46}
          width={SCREEN_WIDTH / 1.2}
          borderColor={'#000'}
          borderWidth={1}
          onPress={handleCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Button>
      </View>
      {/* Success Bottom Sheet */}
      <SuccessBottomSheet ref={SuccessBottomSheetRef}>
        <SuccessPage
          title={'Payment Status updated !!'}
          message={'Hurrah!! You have successfully Payment Status updated'}
          iconUri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirmed%20order.svg'
          }
        />
      </SuccessBottomSheet>
    </>
  );
};
const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  largeText: {
    fontSize: 18,
    color: '#000',
    fontWeight: '700',
  },
  innerText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  cancelText: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '600',
  },
});

export default PaymentStatusUpdate;
