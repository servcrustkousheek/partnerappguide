import React, {useRef, useState} from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  Linking,
  Platform,
} from 'react-native';
import {convertToIST, getCurrentTime} from '../../../../Utils/FormatTime';
import Button from '../../../../Components/Button';
import {SCREEN_WIDTH} from '../../../../Utils/Dimensions';
import BottomSheet from '../../../../Components/BottomSheet';
import PaymentStatusUpdate from './PaymentStatusUpdate';
import InvoiceBottomSheet from './InvoiceBottomSheet';
import {useDispatch} from 'react-redux';
import {InitializeCall} from '../../../../Redux/slices/DashboardSlice';
import {useBottomSheetModal} from '@gorhom/bottom-sheet';

const DeliveryunderreviewDetails = props => {
  const {SingleOrderDetails} = props;
  const PaymentStatusBottomSheetRef = useRef(null);
  const InvoiceBottomSheetRef = useRef(null);
  console.log('SingleOrderDetails for bricks', SingleOrderDetails);

  const [callLoad, setCallLoad] = useState(false);
  const dispatch = useDispatch();
  const {dismissAll} = useBottomSheetModal();

  const InitializeCallById = async () => {
    setCallLoad(true);
    try {
      const response = await dispatch(
        InitializeCall(
          `customersupport/agentToCustomerCalling/${SingleOrderDetails?.id}`,
          null,
          'default',
        ),
      );

      if (response?.status === 'SUCCESS') {
        setCallLoad(false);
        dismissAll();
      } else {
        console.log('Failed to confirm order');
        setCallLoad(false);
      }
    } catch (error) {
      setCallLoad(false);
    } finally {
      setCallLoad(false);
    }
  };

  const openMapsApp = (
    sourceLatitude,
    sourceLongitude,
    destLatitude,
    destLongitude,
  ) => {
    let url;
    if (Platform.OS === 'ios') {
      url = `http://maps.apple.com/?saddr=${sourceLatitude},${sourceLongitude}&daddr=${destLatitude},${destLongitude}`;
    } else if (Platform.OS === 'android') {
      url = `https://www.google.com/maps/dir/?api=1&origin=${sourceLatitude},${sourceLongitude}&destination=${destLatitude},${destLongitude}`;
    }
    Linking.openURL(url);
  };

  // Check if reasonForModify is null to determine which values to show
  const isModified = SingleOrderDetails?.reasonForModify !== null;

  const details = [
    {label: 'Product', value: SingleOrderDetails?.productName},
    {label: 'Sub-Category', value: SingleOrderDetails?.subcategoryName},
    {label: 'Dimensions', value: SingleOrderDetails?.dimensionValue},
    {label: 'Quantity', value: SingleOrderDetails?.qtyStr},
    {
      label: 'Per Unit',
      value: isModified
        ? SingleOrderDetails?.modifiedPricePerUnit
        : SingleOrderDetails?.pricePerUnit,
    },
    {
      label: 'Distance',
      value: `${SingleOrderDetails?.distance} km`,
      isDistance: true,
    },
    {label: 'Payment Mode', value: SingleOrderDetails?.paymentMode},
    {label: 'Payment Status', value: SingleOrderDetails?.paymentStatus},
    {label: 'Order Status', value: SingleOrderDetails?.orderStatus},
    {label: 'Created On', value: convertToIST(SingleOrderDetails?.createdAt)},
    {
      label: 'Bricks Amount(Rs)',
      value: isModified
        ? `${SingleOrderDetails?.revNetPaymentMetalAdj}/-`
        : `${SingleOrderDetails?.netPaymentMetalAdj}/-`,
    },
    {
      label: 'Logistic Amount(Rs)',
      value: isModified
        ? `${SingleOrderDetails?.revNetPaymentLogistics}/-`
        : `${SingleOrderDetails?.netPaymentLogistics}/-`,
    },
    {
      label: 'Total Amount(Rs)',
      value: isModified
        ? `${SingleOrderDetails?.revNetPaymentAdj}/-`
        : `${SingleOrderDetails?.netPaymentAdj}/-`,
    },
    {
      label: 'Vehicle No',
      value: SingleOrderDetails?.tripDetails[0]?.vehicleNumber,
    },
    {
      label: 'Driver Name',
      value: SingleOrderDetails?.tripDetails[0]?.driverName,
    },
    {
      label: 'Mobile No',
      value: SingleOrderDetails?.tripDetails[0]?.driverContactNumber,
    },
  ];

  const handleUpdatePaymentStatus = () => {
    PaymentStatusBottomSheetRef?.current?.present();
  };

  const handleGetInvoice = async () => {
    InvoiceBottomSheetRef?.current?.present();
  };

  return (
    <>
      <ScrollView contentContainerStyle={{paddingBottom: 20, marginTop: 10}}>
        {details.map((item, index) => (
          <View key={index} style={styles.row}>
            <Text style={styles.label}>{item.label}</Text>
            <Text style={styles.separator}>:</Text>
            {item.isDistance ? (
              <View style={styles.valueWithIcon}>
                <Text style={styles.value}>{item.value || 'N/A'}</Text>
                <TouchableOpacity
                  onPress={() => {
                    openMapsApp(
                      SingleOrderDetails?.sourceAddressLat,
                      SingleOrderDetails?.sourceAddressLng,
                      SingleOrderDetails?.destinationAddressLat,
                      SingleOrderDetails?.destinationAddressLng,
                    );
                  }}>
                  <Image
                    source={{
                      uri: 'https://cdn4.iconfinder.com/data/icons/small-n-flat/24/map-marker-512.png',
                    }}
                    style={styles.mapIcon}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={styles.value}>{item.value || 'N/A'}</Text>
            )}
          </View>
        ))}
        {/* {SingleOrderDetails?.paymentMode === 'PAYONDELIVERY' &&
          SingleOrderDetails?.paymentStatus === 'PENDING' && (
            <View style={{alignSelf: 'center', marginVertical: 16}}>
              <Button
                bgColor={'#4E4B66'}
                height={46}
                width={SCREEN_WIDTH / 1.2}
                onPress={handleUpdatePaymentStatus}>
                <Text style={styles.text}>Payment Status</Text>
              </Button>
            </View>
          )} */}
        {/* <View style={{alignSelf: 'center', marginVertical: 10}}>
          <Button
            bgColor={'#0A858F'}
            height={46}
            width={SCREEN_WIDTH / 1.2}
            onPress={handleGetInvoice}>
            <Text style={styles.text}>Invoice</Text>
          </Button>
        </View> */}
        <View style={{alignSelf: 'center', marginVertical: 10}}>
          <Button
            bgColor={'#1FBF21'}
            height={46}
            width={SCREEN_WIDTH / 1.2}
            onPress={InitializeCallById} disabled={callLoad}>
            {callLoad ? (
              <ActivityIndicator size={24} color={'#fff'} />
            ) : (
              <Text style={styles.text}>Call</Text>
            )}
          </Button>
        </View>
      </ScrollView>
      <BottomSheet ref={PaymentStatusBottomSheetRef}>
        <PaymentStatusUpdate />
      </BottomSheet>
      {/* <BottomSheet ref={InvoiceBottomSheetRef}>
        <InvoiceBottomSheet />
      </BottomSheet> */}
    </>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginVertical: 5,
    paddingHorizontal: 20,
    backgroundColor: '#F5F5F5',
    borderRadius: 5,
  },
  label: {
    flex: 4,
    fontSize: 14,
    fontWeight: '500',
  },
  separator: {
    flex: 2,
    textAlign: 'center',
  },
  value: {
    flex: 4,
    fontSize: 14,
    fontWeight: '500',
  },
  text: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  mapIcon: {
    height: 24,
    width: 24,
    marginRight: 65,
  },
  valueWithIcon: {
    flex: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default DeliveryunderreviewDetails;
