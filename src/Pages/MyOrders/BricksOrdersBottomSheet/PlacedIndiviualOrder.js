import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
  Linking,
} from 'react-native';
import React, {useRef} from 'react';
import {useSelector} from 'react-redux';
import Card from '../../../Components/Card';
import {SvgUri} from 'react-native-svg';
import BottomSheet from '../../../Components/BottomSheet';

import {SCREEN_WIDTH} from '../../../Utils/Dimensions';
import Button from '../../../Components/Button';
import DateSelectorAllOrders from '../BricksRender/DateSelectorAllOrders';
import CallButtons from '../../../Components/CallButtons';

const PlacedIndiviualOrder = props => {
  const {SingleOrderDetails} = useSelector(state => state.Bricks);
  const DateBottomSheetModalRef = useRef(null);
  const {setModalVisible} = props;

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
              ₹ {SingleOrderDetails?.reasonForModify === null 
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
      <View style={styles.buttons}>
        <CallButtons />
        {SingleOrderDetails.paymentStatus === 'PENDING' &&
        (SingleOrderDetails?.paymentMode === 'OTHERS' ||
          SingleOrderDetails?.paymentMode === 'UPI') ? (
          <View>
            <Card bgColor={'gray'} height={72} disabled={true}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingHorizontal: 16,
                  alignItems: 'center',
                }}>
                <Text style={styles.buttonText}>Confirm</Text>
                <SvgUri
                  uri={
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirm.svg'
                  }
                  height={24}
                  width={24}
                />
              </View>
            </Card>
          </View>
        ) : (
          <Card
            bgColor={'#5372E7'}
            height={72}
            onPress={() => DateBottomSheetModalRef?.current?.present()}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 16,
                alignItems: 'center',
              }}>
              <Text style={styles.buttonText}>Confirm</Text>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirm.svg'
                }
                height={24}
                width={24}
              />
            </View>
          </Card>
        )}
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
      <BottomSheet ref={DateBottomSheetModalRef}>
        <DateSelectorAllOrders />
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
});

export default PlacedIndiviualOrder;
