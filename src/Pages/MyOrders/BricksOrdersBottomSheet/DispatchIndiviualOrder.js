import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Linking,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import React, {useRef, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import Card from '../../../Components/Card';
import {SvgUri} from 'react-native-svg';

import {SCREEN_WIDTH} from '../../../Utils/Dimensions';
import Button from '../../../Components/Button';

import {
  GetChallan,
  GetVehiclesByBranchId,
  UpadateDispactchOrders,
} from '../../../Redux/slices/BricksSalesSlice';

import SuccessBottomSheet from '../../../Components/SuccessBottomSheet';
import SuccessPage from '../../../Components/SuccessPage';
import CallButtons from '../../../Components/CallButtons';
import {GetDataRequest, PostDataRequest} from '../../../Utils/APIKit';

const DispatchIndiviualOrder = () => {
  const {SingleOrderDetails} = useSelector(state => state.Bricks);
  const [load, setLoad] = useState(false);
  const [deliveryLoad, setDeliveryLoad] = useState(false);
  const SuccessBottomSheetRef = useRef(null);

  const dispatch = useDispatch();

  const handleGetChallan = async () => {
    setLoad(true);
    try {
      const response = await dispatch(
        GetChallan(
          `orders/getPreSignedUrl/${SingleOrderDetails?.dcUrl}`,
          null,
          'default',
        ),
      );
      console.log('dc brick --- :', response);
      if (response?.status === 'SUCCESS') {
        setLoad(false);
        if (Linking.canOpenURL(response?.data?.url)) {
          await Linking.openURL(response?.data?.url);
        }
      } else {
        console.log('Failed to confirm order');
        setLoad(false);
      }
    } catch (error) {
      setLoad(false);
    } finally {
      setLoad(false);
    }
  };
  const handleUpdateOrder = async () => {
    setDeliveryLoad(true);
    try {
      const response = await dispatch(
        UpadateDispactchOrders(
          '/orders',
          {
            ...SingleOrderDetails,
            id: SingleOrderDetails?.id,
            orderStatus: 'delivered',
            transportOpted: SingleOrderDetails?.transportOpted,
            manualDcNo: SingleOrderDetails?.manualDcNo,
          },
          'default',
        ),
      );

      if (response?.status === 'SUCCESS') {
        setDeliveryLoad(false);
        SuccessBottomSheetRef?.current?.present();
      } else {
        console.log('Failed to confirm order');
        setDeliveryLoad(false);
      }
    } catch (error) {
      setDeliveryLoad(false);
    } finally {
      setDeliveryLoad(false);
    }
  };

  // const getReganaratedDeliveryChallan = () => {
  //   console.log('getReganaratedDeliveryChallan ::');
  //   if (!SingleOrderDetails?.id) {
  //     Alert.alert('Info', 'No order selected');
  //     return;
  //   }
  //   // console.log('order data :', orderDetails);
  //   const requestBody = {
  //     id: SingleOrderDetails?.id,
  //     infoRegenerate: 'DC',
  //   };

  //       setLoad(true);

  //   PostDataRequest(`orders/reGenerateInvoiceAndDc`, requestBody, 'default')
  //     .then(regDC => {
  //       console.log('Delivery Challan URL response:', regDC);

  //       if (regDC?.status === 200 || regDC?.status === 201) {
  //         const dcUrl = regDC.data?.dcURL;
  //         if (!dcUrl) throw new Error('Delivery Challan URL missing');

  //         // ✅ Step 2: Fetch pre-signed URL
  //         return GetDataRequest(
  //           `orders/getPreSignedUrl/${dcUrl}`,
  //           null,
  //           'default',
  //         );
  //       } else {
  //         throw new Error('Failed to get Delivery Challan URL');
  //       }
  //     })
  //     .then(res => {
  //       console.log('Pre-signed URL response:', res);

  //       if ((res?.status === 200 || res?.status === 201) && res.data?.url) {
  //         // ✅ Step 3: Open URL in browser
  //         return Linking.openURL(res.data.url);
  //       } else {
  //         throw new Error('Invalid pre-signed URL response');
  //       }
  //     })
  //     .then(() => {
  //       console.log('✅ Successfully opened Delivery Challan URL');
  //     })
  //     .catch(error => {
  //       console.error('❌ Error in getReganaratedDeliveryChallan:', error);

  //       let errorMessage = 'Failed to download Delivery Challan';
  //       if (error.message === 'Failed to get Delivery Challan URL') {
  //         errorMessage =
  //           'Unable to retrieve Delivery Challan. Please try again later.';
  //       } else if (error.message === 'Invalid pre-signed URL response') {
  //         errorMessage =
  //           'Error in generating download link. Please contact support.';
  //       } else if (error.message.includes('EUNSPECIFIED')) {
  //         errorMessage =
  //           'Unable to open Delivery Challan. It may have been downloaded to your device.';
  //       } else if (error.message === 'Delivery Challan URL missing') {
  //         errorMessage = 'No Delivery Challan URL returned from server.';
  //       }

  //       Alert.alert('Error', errorMessage);
  //     });
  // };

  const getReganaratedDeliveryChallan = async () => {
    console.log('getReganaratedDeliveryChallan ::');

    if (!SingleOrderDetails?.id) {
      Alert.alert('Info', 'No order selected');
      return;
    }

    const requestBody = {
      id: SingleOrderDetails?.id,
      infoRegenerate: 'DC',
    };

    try {
      setLoad(true); // ✅ Start loader

      // Step 1: Generate DC
      const regDC = await PostDataRequest(
        `orders/reGenerateInvoiceAndDc`,
        requestBody,
        'default',
      );

      console.log('Delivery Challan URL response:', regDC);

      if (regDC?.status !== 200 && regDC?.status !== 201)
        throw new Error('Failed to get Delivery Challan URL');

      const dcUrl = regDC.data?.dcURL;
      if (!dcUrl) throw new Error('Delivery Challan URL missing');

      // Step 2: Get pre-signed URL
      const res = await GetDataRequest(
        `orders/getPreSignedUrl/${dcUrl}`,
        null,
        'default',
      );

      console.log('Pre-signed URL response:', res);

      if ((res?.status === 200 || res?.status === 201) && res.data?.url) {
        await Linking.openURL(res.data.url);
        console.log('✅ Successfully opened Delivery Challan URL');
      } else {
        throw new Error('Invalid pre-signed URL response');
      }
    } catch (error) {
      console.error('❌ Error in getReganaratedDeliveryChallan:', error);

      let errorMessage = 'Failed to download Delivery Challan';
      if (error.message === 'Failed to get Delivery Challan URL') {
        errorMessage =
          'Unable to retrieve Delivery Challan. Please try again later.';
      } else if (error.message === 'Invalid pre-signed URL response') {
        errorMessage =
          'Error in generating download link. Please contact support.';
      } else if (error.message.includes('EUNSPECIFIED')) {
        errorMessage =
          'Unable to open Delivery Challan. It may have been downloaded to your device.';
      } else if (error.message === 'Delivery Challan URL missing') {
        errorMessage = 'No Delivery Challan URL returned from server.';
      }

      Alert.alert('Error', errorMessage);
    } finally {
      setLoad(false); // ✅ Stop loader always (success or failure)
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

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.largeText}>{SingleOrderDetails?.id}</Text>
        <View style={styles.innerContainer}>
          <Text style={styles.productText}>
            {SingleOrderDetails?.productName}
          </Text>
          <View style={styles.verticalLine} />
          <Text style={styles.productText}>{SingleOrderDetails?.qtyStr}</Text>
          <View style={styles.verticalLine} />
          <Text style={styles.productText}>
            {SingleOrderDetails?.dimensionValue}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            gap: 10,
            marginTop: 10,
            alignItems: 'center',
          }}>
          {SingleOrderDetails?.subcategoryName && (
            <Text style={styles.productText}>
              {SingleOrderDetails?.subcategoryName}
            </Text>
          )}
          <View style={styles.verticalLine} />
          <Text style={styles.productText}>
            {SingleOrderDetails?.distance} Kms
          </Text>
          <TouchableOpacity
            // onPress={handleMapPress}>
            onPress={() => {
              openMapsApp(
                SingleOrderDetails?.sourceAddressLat, // Add source latitude
                SingleOrderDetails?.sourceAddressLng, // Add source longitude
                SingleOrderDetails?.destinationAddressLat,
                SingleOrderDetails?.destinationAddressLng,
              );
            }}>
            <Image
              source={{
                uri: 'https://cdn4.iconfinder.com/data/icons/small-n-flat/24/map-marker-512.png',
              }}
              style={{height: 24, width: 24}}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
        <View style={styles.totalContainer}>
          <Text style={styles.totalText}>
            Net Receivable:{' '}
            <Text style={styles.priceText}>
              ₹{' '}
              {SingleOrderDetails?.reasonForModify === null
                ? SingleOrderDetails?.netPaymentAdj
                : SingleOrderDetails?.revNetPaymentAdj}
            </Text>
          </Text>
        </View>
      </View>
      <View>
        <View style={styles.container}>
          <View style={{marginTop: 10, flexDirection: 'row', gap: 5}}>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/vehicle.svg'
              }
              height={24}
              width={24}
            />
            <Text style={styles.textTrip}>
              {SingleOrderDetails?.tripDetails?.length > 0
                ? SingleOrderDetails?.tripDetails[0]?.vehicleNumber
                : ''}
            </Text>
          </View>
          <View style={{marginTop: 5, flexDirection: 'row', gap: 5}}>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/person.svg'
              }
              height={24}
              width={24}
            />
            <Text style={styles.textTrip}>
              {SingleOrderDetails?.tripDetails?.length > 0
                ? SingleOrderDetails?.tripDetails[0]?.driverName
                : ''}
            </Text>
          </View>
          <View style={{marginTop: 5, flexDirection: 'row', gap: 5}}>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/call.svg'
              }
              height={24}
              width={24}
            />
            <Text style={styles.textTrip}>
              {SingleOrderDetails?.tripDetails?.length > 0
                ? SingleOrderDetails?.tripDetails[0]?.driverContactNumber
                : ''}
            </Text>
          </View>
        </View>
      </View>
      {SingleOrderDetails?.paymentMode === 'OTHERS' && (
        <View
          style={{
            paddingHorizontal: 25,
            marginTop: 10,
            flexDirection: 'row',
            gap: 2,
            alignItems: 'center',
          }}>
          <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Net%20banking.svg'
            }
            height={24}
            width={24}
          />
          <Text style={styles.bankText}>Net Banking</Text>
        </View>
      )}
      {SingleOrderDetails?.paymentMode === 'UPI' && (
        <View
          style={{
            paddingHorizontal: 25,
            marginTop: 10,
            flexDirection: 'row',
            gap: 2,
            alignItems: 'center',
          }}>
          <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Upi.svg'
            }
            style={{height: 20, width: 20, marginTop: 5}}
          />
          <Text style={{fontSize: 10, fontWeight: '400'}}> UPI</Text>
        </View>
      )}
      {SingleOrderDetails?.paymentMode === 'PAYONDELIVERY' && (
        <View
          style={{
            paddingHorizontal: 25,
            marginTop: 10,
            flexDirection: 'row',
            gap: 2,
            alignItems: 'center',
          }}>
          <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/POD.svg'
            }
            height={24}
            width={24}
          />
          <Text style={styles.bankText}>Pay on Delivery</Text>
        </View>
      )}

      <View style={styles.buttons}>
        <CallButtons />
        <Card
          bgColor={'#FF9F24'}
          height={72}
          onPress={handleUpdateOrder}
          disabled={deliveryLoad}>
          {deliveryLoad ? (
            <ActivityIndicator size={24} color={'#fff'} />
          ) : (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 16,
                alignItems: 'center',
              }}>
              <Text style={styles.buttonText}>Delivered</Text>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirm.svg'
                }
                height={24}
                width={24}
              />
            </View>
          )}
        </Card>
      </View>
      <View style={{alignSelf: 'center'}}>
        <Button
          bgColor={'#0A858F'}
          height={46}
          width={SCREEN_WIDTH / 1.2}
          onPress={handleGetChallan}
          disabled={load}>
          {load ? (
            <ActivityIndicator size={24} color={'#fff'} />
          ) : (
            <Text style={styles.cancelText}>Delivery challan</Text>
          )}
        </Button>
      </View>

      <View style={{alignSelf: 'center', marginTop: 10}}>
        <Button
          bgColor={'#0A858F'}
          height={46}
          width={SCREEN_WIDTH / 1.2}
          onPress={getReganaratedDeliveryChallan}
          disabled={load}>
          {load ? (
            <ActivityIndicator size={24} color={'#fff'} />
          ) : (
            <Text style={styles.cancelText}>RegeneratedDC</Text>
          )}
        </Button>
      </View>

      <SuccessBottomSheet ref={SuccessBottomSheetRef}>
        <SuccessPage
          title={'Order updated !!'}
          message={'Hurrah!! You have successfully Order updated'}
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
    paddingHorizontal: 25,
  },
  innerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
  },
  largeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#242A37',
  },
  verticalLine: {
    width: 1,
    height: '60%',
    backgroundColor: '#ccc',
    marginHorizontal: 8,
  },
  productText: {
    fontSize: 16,
    color: '#333',
  },
  totalText: {
    fontSize: 18,
    fontWeight: '400',
  },
  priceText: {
    fontSize: 20,
    color: '#000000',
    fontWeight: '700',
  },
  totalContainer: {
    marginTop: 16,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 16,
    marginTop: 20,
  },
  buttonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '700',
  },
  cancelText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '700',
  },
  FilterContainer: {
    height: 40,
    width: SCREEN_WIDTH / 1.1,
    backgroundColor: '#E7E7E7',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    alignSelf: 'center',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C9C9C9',
    marginTop: 10,
  },
  container1: {
    padding: 10,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  fieldContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '400',
    marginBottom: 5,
    color: '#4E4B66',
  },
  datePicker: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#4E4B6659',
    borderRadius: 16,
    backgroundColor: '#EFEFF4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  input: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#4E4B6659',
    borderRadius: 16,
    backgroundColor: '#EFEFF4',
  },
  dropdown: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#4E4B6659',
    borderRadius: 16,
    backgroundColor: '#EFEFF4',
  },
  closeButton: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    alignItems: 'center',
    width: SCREEN_WIDTH / 1.2,
    alignSelf: 'center',
    borderWidth: 1,
  },
  ApplyButton: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#08776E',
    borderRadius: 8,
    alignItems: 'center',
    width: SCREEN_WIDTH / 1.2,
    alignSelf: 'center',
  },
  closeButtonText: text => ({
    color: text,
    fontSize: 16,
    fontWeight: '600',
  }),
});
export default DispatchIndiviualOrder;
