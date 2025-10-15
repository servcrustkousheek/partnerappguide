import { View, Text, StyleSheet, ActivityIndicator, Linking } from 'react-native';
import React, { useRef, useState } from 'react';
import Button from '../../../../Components/Button';
import { SCREEN_WIDTH } from '../../../../Utils/Dimensions';
import { useDispatch, useSelector } from 'react-redux';
import { useBottomSheetModal } from '@gorhom/bottom-sheet';
import {
  GetAllPDF,
  UpdatePaymentStatus,
} from '../../../../Redux/slices/SalesSlice';
import SuccessBottomSheet from '../../../../Components/SuccessBottomSheet';
import SuccessPage from '../../../../Components/SuccessPage';

const InvoiceBottomSheet = () => {
  const { SingleOrderDetails,regDC } = useSelector(state => state.Sale);

  const { dismiss, dismissAll } = useBottomSheetModal();
  const [AggregateLoad, setAggregateLoad] = useState(false);
  const [LogisticLoad, setLogisticLoad] = useState(false);
  const [PODLoad, setPODLoad] = useState(false);
  const SuccessBottomSheetRef = useRef(null);
  const [dcurl, setDcurl] = useState('');
  const dispatch = useDispatch();
  console.log(SingleOrderDetails)



  const handleGetAggergatePDF = async () => {
    setAggregateLoad(true);
    try {
      const response = await dispatch(

        GetAllPDF(
          `orders/getPreSignedUrl/${SingleOrderDetails?.invoiceUrl}`,
          null,
          'default',
        ),
      );

      if (response?.status === 'SUCCESS') {
        setAggregateLoad(false);
        dismissAll();
        if (Linking.canOpenURL(response?.data?.url)) {
          await Linking.openURL(response?.data?.url);
        }
      } else {
        console.log('Failed to confirm order');
        setAggregateLoad(false);
      }
    } catch (error) {
      setAggregateLoad(false);
    } finally {
      setAggregateLoad(false);
    }
  };
  const handleGetLogisticsPDF = async () => {
    setLogisticLoad(true);
    
    try {
      const response = await dispatch(
        GetAllPDF(
          `orders/getPreSignedUrl/${SingleOrderDetails?.logisticsInvoiceUrl}`,
          null,
          'default',
        ),
      );

      if (response?.status === 'SUCCESS') {
        setLogisticLoad(false);
        dismissAll();
        if (Linking.canOpenURL(response?.data?.url)) {
          await Linking.openURL(response?.data?.url);
        }
      } else {
        console.log('Failed to confirm order');
        setLogisticLoad(false);
      }
    } catch (error) {
      setLogisticLoad(false);
    } finally {
      setLogisticLoad(false);
    }
  };
  const handleGetPODPDF = async () => {
    setPODLoad(true); //
    try {
      const response = await dispatch(
        GetAllPDF(
          `orders/getPreSignedUrl/${SingleOrderDetails?.podInvoiceUrl}`,
          null,
          'default',
        ),
      );

      console.log('RESPONSE OF POD PDF', response);

      if (response?.status === 'SUCCESS') {
        setPODLoad(false);
        dismissAll();
        if (Linking.canOpenURL(response?.data?.url)) {
          await Linking.openURL(response?.data?.url);
        }
      } else {
        console.log('Failed to confirm order');
        setPODLoad(false);
      }
    } catch (error) {
      setPODLoad(false);
    } finally {
      setPODLoad(false);
    }
  };

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.largeText}>Payment Status Update</Text>
      </View>
      <View style={{ alignSelf: 'center', marginTop: 10 }}>
        <Button
          bgColor={'#0A858F'}
          height={46}
          width={SCREEN_WIDTH / 1.2}
          onPress={handleGetAggergatePDF} disabled={AggregateLoad}>
          {AggregateLoad ? (
            <ActivityIndicator size={24} color={'#fff'} />
          ) : (
            <Text style={styles.innerText}>Aggregate PDF</Text>
          )}
        </Button>
      </View>

      <View style={{ alignSelf: 'center', marginTop: 10 }}>
        <Button
          bgColor={'#0A858F'}
          height={46}
          width={SCREEN_WIDTH / 1.2}
          onPress={handleGetLogisticsPDF} disabled={LogisticLoad}>
          {LogisticLoad ? (
            <ActivityIndicator size={24} color={'#fff'} />
          ) : (
            <Text style={styles.innerText}>Logistics PDF</Text>
          )}
        </Button>
      </View>
      {SingleOrderDetails.paymentMode === 'PAYONDELIVERY' && <View style={{ alignSelf: 'center', marginTop: 10 }}>
        <Button
          bgColor={'#0A858F'}
          height={46}
          width={SCREEN_WIDTH / 1.2}
          onPress={handleGetPODPDF} disabled={PODLoad}>
          {PODLoad ? (
            <ActivityIndicator size={24} color={'#fff'} />
          ) : (
            <Text style={styles.innerText}>POD Invoice PDF</Text>
          )}
        </Button>
      </View>}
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

export default InvoiceBottomSheet;
