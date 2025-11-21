import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  Platform,
  Linking,
} from 'react-native';
import React, {useRef, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import Card from '../../../Components/Card';
import {SvgUri} from 'react-native-svg';
import BottomSheet from '../../../Components/BottomSheet';

import {SCREEN_WIDTH} from '../../../Utils/Dimensions';
import Button from '../../../Components/Button';

import {GetVehiclesByBranchId} from '../../../Redux/slices/BricksSalesSlice';

import AddTrip from '../../Sales/BricksOnlineSales/OrdersBottomsSheets/AddTrip';
import ManualDCNumberAllOrders from '../BricksRender/ManualDCNumberAllOrders';
import CallButtons from '../../../Components/CallButtons';

const ConfirmedIndiviualOrder = props => {
  const {SingleOrderDetails} = useSelector(state => state.Bricks);
  const {setModalVisible} = props;
  const OpenAddTripBottomSheetModalRef = useRef(null);
  const [load, setLoad] = useState(false);
  const DispatchBottomSheetModalRef = useRef(null);
  const dispatch = useDispatch();

  const handleOpenTripSheet = async () => {
    setLoad(true);
    const Payload = {
      dimensionMasterId: SingleOrderDetails?.dimensionMasterId,
      quantityValue: JSON.stringify(SingleOrderDetails?.quantityValue),
    };

    try {
      const response = await dispatch(
        GetVehiclesByBranchId(
          `vehicleBranchMapping/availableVehiclesBasedOnBranchForBricks/${SingleOrderDetails?.branchId}`,
          Payload,
          'default',
        ),
      );

      if (response?.status === 'SUCCESS') {
        setLoad(false);
        OpenAddTripBottomSheetModalRef?.current?.present();
      } else {
        console.log('Failed to confirm order', response);
        setLoad(false);
      }
    } catch (error) {
      setLoad(false);
    } finally {
      setLoad(false);
    }
  };
  const handleDispatch = () => {
    // Dispatch your action here
    DispatchBottomSheetModalRef?.current?.present();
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
      {SingleOrderDetails?.tripDetails?.length > 0 &&
      SingleOrderDetails?.tripDetails[0]?.vehicleNumber &&
      SingleOrderDetails?.tripDetails[0]?.driverContactNumber ? (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}>
          <View style={styles.container}>
            <Text style={styles.largeText}>Trip Details</Text>
            <Text>{SingleOrderDetails?.id}</Text>
            <View style={{marginTop: 10, flexDirection: 'row', gap: 5}}>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/vehicle.svg'
                }
                height={20}
                width={20}
              />
              <Text style={styles.textTrip}>
                {SingleOrderDetails?.tripDetails[0]?.vehicleNumber}
              </Text>
            </View>
            <View style={{marginTop: 5, flexDirection: 'row', gap: 5}}>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/person.svg'
                }
                height={20}
                width={20}
              />
              <Text style={styles.textTrip}>
                {SingleOrderDetails?.tripDetails[0]?.driverName}
              </Text>
            </View>
            <View style={{marginTop: 5, flexDirection: 'row', gap: 5}}>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/call.svg'
                }
                height={20}
                width={20}
              />
              <Text style={styles.textTrip}>
                {SingleOrderDetails?.tripDetails[0]?.driverContactNumber}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={{paddingHorizontal: 20}}
            onPress={handleOpenTripSheet}
            disabled={load}>
            {load ? (
              <ActivityIndicator size={24} color={'#000000'} />
            ) : (
              // <SvgUri
              //   uri={
              //     'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Edit.svg'
              //   }
              // />

              <>
                {SingleOrderDetails?.tripDetails?.length > 0 ? (
                  SingleOrderDetails?.tripDetails[0]?.logisticsDeliveredBy?.toUpperCase() ===
                  'THIRDPARTY' ? (
                    <SvgUri uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Vector.svg" />
                  ) : (
                    <SvgUri uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Edit.svg" />
                  )
                ) : null}
              </>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.container}>
            <Text style={styles.largeText}>{SingleOrderDetails?.id}</Text>
            <View style={styles.innerContainer}>
              <Text style={styles.productText}>
                {SingleOrderDetails?.productName}
              </Text>
              <View style={styles.verticalLine} />
              <Text style={styles.productText}>
                {SingleOrderDetails?.qtyStr}
              </Text>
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
        </>
      )}
      <View style={styles.buttons}>
        <CallButtons />
        <Card
          bgColor={'#5372E7'}
          height={72}
          // onPress={
          //   SingleOrderDetails?.tripDetails?.length > 0
          //     ? handleDispatch
          //     : handleOpenTripSheet
          // }

          onPress={
            SingleOrderDetails?.tripDetails?.length > 0
              ? SingleOrderDetails?.tripDetails[0]?.vehicleNumber &&
                SingleOrderDetails?.tripDetails[0]?.driverContactNumber
                ? handleDispatch
                : handleOpenTripSheet
              : handleOpenTripSheet
          }
          disabled={load}>
          {load && SingleOrderDetails?.tripDetails?.length === 0 ? (
            <ActivityIndicator size={24} color={'white'} />
          ) : (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 16,
                alignItems: 'center',
              }}>
              <Text style={styles.buttonText}>
                {/* {SingleOrderDetails?.tripDetails?.length > 0
                  ? 'Dispatch'
                  : 'Add Trip'} */}

                {SingleOrderDetails?.tripDetails?.length > 0
                  ? SingleOrderDetails?.tripDetails[0]?.vehicleNumber &&
                    SingleOrderDetails?.tripDetails[0]?.driverContactNumber
                    ? 'Dispatch'
                    : 'Add Trip'
                  : 'Add Trip'}
              </Text>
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
      <View style={{paddingHorizontal: 20}}>
        <Text style={{fontSize: 14, color: 'red'}}>
          * Expected Delivery Date:{' '}
          <Text style={{fontSize: 14, color: 'red'}}>
            {SingleOrderDetails?.expectedDispatchDateStr}
          </Text>
        </Text>
      </View>
      {SingleOrderDetails.paymentStatus === 'PENDING' &&
      (SingleOrderDetails?.paymentMode === 'OTHERS' ||
        SingleOrderDetails?.paymentMode === 'UPI') ? (
        <View style={{marginTop: 40, alignSelf: 'center'}}>
          <Button
            bgColor={'gray'}
            height={38}
            borderColor="#575757"
            borderWidth={1}
            disabled={true}>
            <Text style={styles.cancelText}>Cancel Order</Text>
          </Button>
        </View>
      ) : (
        <View style={{marginTop: 40, alignSelf: 'center'}}>
          <Button
            bgColor={'#FFC5C5'}
            height={38}
            borderColor="#575757"
            borderWidth={1}
            onPress={() => setModalVisible(true)}>
            <Text style={styles.cancelText}>Cancel Order</Text>
          </Button>
        </View>
      )}

      <BottomSheet ref={OpenAddTripBottomSheetModalRef}>
        {/* <AddTrip
          title={
            SingleOrderDetails?.tripDetails?.length > 0
              ? 'Edit Trip'
              : 'Add Trip'
          }
        /> */}

        <AddTrip
          title={
            SingleOrderDetails?.tripDetails?.length > 0
              ? // First check THIRD PARTY
                SingleOrderDetails?.tripDetails[0]?.logisticsDeliveredBy?.toUpperCase() ===
                'THIRDPARTY'
                ? 'View Details'
                : // Otherwise Edit or Add
                SingleOrderDetails?.tripDetails[0]?.vehicleNumber &&
                  SingleOrderDetails?.tripDetails[0]?.driverContactNumber
                ? 'Edit Trip'
                : 'Add Trip'
              : 'Add Trip'
          }
        />
      </BottomSheet>

      {/* Manual Dc Number BottomSheet */}
      <BottomSheet ref={DispatchBottomSheetModalRef}>
        <ManualDCNumberAllOrders />
      </BottomSheet>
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
  textTrip: {
    color: '#4E4B66',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ConfirmedIndiviualOrder;
