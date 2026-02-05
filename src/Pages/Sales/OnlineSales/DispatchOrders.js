import {
  View,
  Text,
  FlatList,
  ImageBackground,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Linking,
  Image,
  Platform,
} from 'react-native';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import {
  EmptyPlacedOrders,
  GetChallan,
  GetDispatchOrders,
  GetmoreData,
  GetSingleOrderDetails,
  UpadateDispactchOrders,
} from '../../../Redux/slices/SalesSlice';
import RenderPlacedItems from './RenderPages/RenderPlacedItems';
import LoadingScreen from '../../../Components/LoadingScreen';
import BottomSheet from '../../../Components/BottomSheet';
import {SvgUri} from 'react-native-svg';
import Card from '../../../Components/Card';
import {SCREEN_HEIGHT, SCREEN_WIDTH} from '../../../Utils/Dimensions';
import Button from '../../../Components/Button';
import DatePicker from 'react-native-date-picker';
import {Dropdown} from 'react-native-element-dropdown';
import {PaymentMode, PayStatus} from '../../../Utils/Status';
import moment from 'moment';
import RenderConfirmedItems from './RenderPages/RenderPlacedItems';
import RenderDispatchItems from './RenderPages/RenderDispatchItems';
import {useBottomSheetModal} from '@gorhom/bottom-sheet';
import SuccessBottomSheet from '../../../Components/SuccessBottomSheet';
import SuccessPage from '../../../Components/SuccessPage';
import CallButtons from '../../../Components/CallButtons';
import {storeDateRange} from '../../../Redux/slices/DashboardSlice';
import {GetDataRequest, PostDataRequest} from '../../../Utils/APIKit';

const DispatchOrders = ({route}) => {
  const {userDetails} = useSelector(state => state.Auth);
  const {DispatchOrders, isLoading, moreData, SingleOrderDetails} = useSelector(
    state => state.Sale,
  );
  console.log('SingleOrderDetails :: ', SingleOrderDetails);
  const {branchId, selectedBranch, dateRange} = useSelector(
    state => state.Dash,
  );
  const dispatch = useDispatch();
  const {dismissAll} = useBottomSheetModal();
  const {name} = route.params;
  const [page, SetPage] = useState(1);
  const [startDate, setStartDate] = useState(moment());
  const [endDate, setEndDate] = useState(moment());
  const [isStartDatePickerOpen, setStartDatePickerOpen] = useState(false);
  const [isEndDatePickerOpen, setEndDatePickerOpen] = useState(false);
  const [orderStatus, setOrderStatus] = useState(null);
  const [paymentMode, setPaymentMode] = useState(null);
  const [orderInput, setOrderInput] = useState('');
  const [dateSelected, setDateSelected] = useState(false);
  const bottomSheetModalRef = useRef(null);
  const FilterBottomSheetModalRef = useRef(null);
  console.log(SingleOrderDetails);
  const [load, setLoad] = useState(false);
  const [deliveryLoad, setDeliveryLoad] = useState(false);
  const SuccessBottomSheetRef = useRef(null);
   const CatogerytypeDP = [{label:'B2B',value:'b2b'},{label:'B2C',value:'b2c'},{label:'EPC',value:'epc'}]
    const [selectedCatogerytype,SetselectedCatogerytype] =  useState('b2c');

  const payload = useMemo(
    () => ({
      companyId: userDetails?.['custom:companyId'],
      branchId: selectedBranch ? selectedBranch : branchId ? branchId : null,
      currentPage: page,
      limit: 10,
      categoryType: 'stoneaggregate',
      toggleStatus: true,
      startDate: dateRange?.startDate
        ? dateRange.startDate
        : dateSelected
        ? moment(startDate).format('YYYY-MM-DD')
        : null,
      endDate: dateRange?.endDate
        ? dateRange.endDate
        : dateSelected
        ? moment(endDate).format('YYYY-MM-DD')
        : null,
      orderStatus: name || null,
      paymentStatus: orderStatus === 'All' ? null : orderStatus || null,
       customerType: selectedCatogerytype || null,
      paymentMode:
        paymentMode === 'All'
          ? null
          : paymentMode === 'UPI' ||
            paymentMode === 'NETBANKING' ||
            paymentMode === 'EPOD'
          ? 'OTHERS'
          : paymentMode,
      id: orderInput ? orderInput.toUpperCase() : '',
    }),
    [
      page,
      dateSelected,
      startDate,
      endDate,
      orderStatus,
      paymentMode,
      selectedCatogerytype,
      orderInput,
      dateRange,
    ],
  );

  useFocusEffect(
    useCallback(() => {
      dispatch(EmptyPlacedOrders());
      dismissAll();
      SetPage(1);
      if (page === 1) {
        dispatch(
          GetDispatchOrders(
            'orders/ordersAlongWithPaginationAndFilters',
            {...payload, currentPage: 1},
            'default',
            1,
          ),
        );
      }
    }, [selectedCatogerytype]),
  );

  useEffect(() => {
    if (page > 1 && moreData) {
      console.log(payload, 'payload');
      dispatch(
        GetDispatchOrders(
          'orders/ordersAlongWithPaginationAndFilters',
          payload,
          'default',
          page,
        ),
      );
    }
  }, [page]);
  const filteredOrders = useMemo(() => {
  if (!selectedCatogerytype) return DispatchOrders;
  return DispatchOrders.filter(order => order.customerType === selectedCatogerytype);
}, [DispatchOrders, selectedCatogerytype]);

  const moreLoadData = () => {
    if (moreData) {
      SetPage(page + 1);
    }
  };

  const renderItem = useCallback(
    ({item, index}) => {
      return (
        <RenderDispatchItems
          item={item}
          index={index}
          handleAddSingleItem={handleAddSingleItem}
        />
      );
    },
    [DispatchOrders],
  );
  const handleAddSingleItem = useCallback(el => {
    dispatch(GetSingleOrderDetails(el));
    bottomSheetModalRef.current?.present();
  }, []);

  const ApplyFilter = () => {
    dispatch(EmptyPlacedOrders());
    SetPage(1);
    dispatch(GetmoreData(true));
    let updatedPayload = {
      ...payload,
      currentPage: 1,
      startDate: dateSelected ? moment(startDate).format('YYYY-MM-DD') : null,
      endDate: dateSelected ? moment(endDate).format('YYYY-MM-DD') : null,
    };

    // If custom date is selected, remove the existing date range from Redux
    if (dateSelected) {
      dispatch(
        storeDateRange({
          startDate: null,
          endDate: null,
        }),
      );
    }
    dispatch(
      GetDispatchOrders(
        'orders/ordersAlongWithPaginationAndFilters',
        updatedPayload,
        'default',
        1,
      ),
    );
    dismissAll();
  };

  const clearFilters = () => {
    dispatch(EmptyPlacedOrders());
    SetPage(1);
    dispatch(GetmoreData(true));
    setDateSelected(false);
    setOrderInput('');
    setPaymentMode(null);
    setOrderStatus(null);
    setStartDate(moment());
    setEndDate(moment());

    dispatch(
      GetDispatchOrders(
        'orders/ordersAlongWithPaginationAndFilters',
        {
          ...payload,
          currentPage: 1,
          startDate: null,
          endDate: null,
          orderStatus: name || null,
          paymentStatus: null,
          paymentMode: null,
          id: '',
        },
        'default',
        1,
      ),
    );
  };

  const FooterLoader = () => {
    return (
      <>
        {DispatchOrders?.length > 0 && moreData ? (
          <View style={{marginTop: 10}}>
            <ActivityIndicator size={24} color={'#fff'} />
          </View>
        ) : (
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: 20,
              height: 40,
            }}>
            <Text
              style={{
                fontSize: 16,
                color: '#FFF',
                fontWeight: '500',
              }}>
              No More Data found
            </Text>
          </View>
        )}
      </>
    );
  };
  if (isLoading && page === 1) {
    return <LoadingScreen />;
  }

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
    <ImageBackground
      source={{
        uri: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Aggregates.png',
      }}
      style={{width: '100%', height: '100%'}}
      resizeMode="stretch">
      <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingHorizontal: 10,
              }}>
                <Dropdown
                            style={styles.dropdown1}
                           data={CatogerytypeDP}
                            labelField="label"
                            valueField="value"
                          value={selectedCatogerytype}   // ✅ bind state here
        onChange={item => SetselectedCatogerytype(item.value)}
        placeholder="Select Category"
                          />
            <TouchableOpacity
              style={styles.FilterContainer}
              onPress={() => {
                FilterBottomSheetModalRef?.current?.present();
              }}>
              <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
                <SvgUri
                  uri={
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Filter%20Black.svg'
                  }
                />
                <Text>Filter</Text>
              </View>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Drop%20Down.svg'
                }
              />
            </TouchableOpacity>
      </View>
      <View>
         <FlatList
                        data={filteredOrders || []}
                        style={{marginTop: 16}}
                        keyExtractor={(item, index) =>
                          item?.id ? `item-${item.id}` : `index-${index}`
                        }
                        renderItem={renderItem}
                        contentContainerStyle={{paddingBottom: 80}}
                        onEndReached={filteredOrders?.length > 0 ? moreLoadData : null}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={filteredOrders?.length > 0 && moreData ? <FooterLoader /> : null}
                        ListEmptyComponent={
                          <View style={{padding: 20, alignItems: 'center', marginTop: 20}}>
                            {isLoading ? (
                              <>
                                <ActivityIndicator size={24} color="#fff" />
                                <Text style={{color: '#fff', marginTop: 10}}>
                                  Loading {selectedCatogerytype?.toUpperCase() || ''} orders...
                                </Text>
                              </>
                            ) : selectedCatogerytype ? (
                              <Text style={{color: '#999', fontSize: 14, fontWeight: '600'}}>
                                No {selectedCatogerytype.toUpperCase()} orders found
                              </Text>
                            ) : (
                              <Text style={{color: '#999', fontSize: 14}}>
                                Select a category to view orders
                              </Text>
                            )}
                          </View>
                        }
                      />
      </View>
      {/* Showing Single Order Details Bottom sheet */}

      <BottomSheet ref={bottomSheetModalRef}>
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
            }}>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Upi.svg'
              }
              style={{height: 24, width: 24}}
            />
            <Text style={styles.bankText}>UPI</Text>
          </View>
        )}
        {SingleOrderDetails?.paymentMode === 'UPI' && (
          <View
            style={{
              paddingHorizontal: 25,
              marginTop: 10,
              flexDirection: 'row',
              gap: 2,
            }}>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Upi.svg'
              }
              style={{height: 24, width: 24}}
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
            }}>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Upi.svg'
              }
              height={24}
              width={24}
            />
            <Text style={styles.bankText}>UPI</Text>
          </View>
        )}
        {SingleOrderDetails?.paymentMode === 'PAYONDELIVERY' && (
          <View
            style={{
              paddingHorizontal: 25,
              marginTop: 10,
              flexDirection: 'row',
              gap: 2,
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
                  height={30}
                  width={30}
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
      </BottomSheet>

      {/* Showing Filters Bottom Sheet */}

      <BottomSheet ref={FilterBottomSheetModalRef}>
        <View style={styles.container1}>
          {/* Title */}
          <Text style={styles.title}>Filter</Text>

          {/* Start Date */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Start Date</Text>
            <TouchableOpacity
              style={styles.datePicker}
              onPress={() => setStartDatePickerOpen(true)}>
              <Text>{startDate.format('YYYY-MM-DD')}</Text>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Calendar.svg'
                }
              />
            </TouchableOpacity>
            <DatePicker
              modal
              open={isStartDatePickerOpen}
              mode="date"
              date={startDate.toDate()} // Convert moment to native Date
              onConfirm={date => {
                setStartDate(moment(date));
                setDateSelected(true); // Convert native Date to moment
                setStartDatePickerOpen(false);
              }}
              onCancel={() => setStartDatePickerOpen(false)}
            />
          </View>

          {/* End Date */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>End Date</Text>
            <TouchableOpacity
              style={styles.datePicker}
              onPress={() => setEndDatePickerOpen(true)}>
              <Text>{endDate.format('YYYY-MM-DD')}</Text>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Calendar.svg'
                }
              />
            </TouchableOpacity>
            <DatePicker
              modal
              open={isEndDatePickerOpen}
              mode="date"
              date={endDate.toDate()} // Convert moment to native Date
              onConfirm={date => {
                setEndDate(moment(date)); // Convert native Date to moment
                setEndDatePickerOpen(false);
              }}
              onCancel={() => setEndDatePickerOpen(false)}
            />
          </View>

          {/* Order ID */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Order ID</Text>
            <TextInput
              style={styles.input}
              value={orderInput}
              placeholder="Enter Order ID"
              placeholderTextColor="#C0C0C0"
              onChangeText={value => setOrderInput(value)}
            />
          </View>

          {/* Order Status Dropdown */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Payment Status</Text>
            <Dropdown
              style={styles.dropdown}
              data={PayStatus}
              labelField="label"
              valueField="value"
              placeholder="Select Payment Status"
              value={orderStatus}
              dropdownPosition="top"
              onChange={item => setOrderStatus(item.value)}
            />
          </View>

          {/* Payment Mode Dropdown */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Payment Mode</Text>
            <Dropdown
              style={styles.dropdown}
              data={PaymentMode}
              labelField="label"
              valueField="value"
              placeholder="Select Payment Mode"
              value={paymentMode}
              dropdownPosition="top"
              onChange={item => setPaymentMode(item.value)}
            />
          </View>

          {/* Close Button */}
          <TouchableOpacity style={styles.ApplyButton} onPress={ApplyFilter}>
            <Text style={styles.closeButtonText('#FFFFFF')}>Submit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.closeButton} onPress={clearFilters}>
            <Text style={styles.closeButtonText('#000000')}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </BottomSheet>
      {/* Success Page PopUp */}
      <SuccessBottomSheet ref={SuccessBottomSheetRef}>
        <SuccessPage
          title={'Order updated !!'}
          message={'Hurrah!! You have successfully Order updated'}
          iconUri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirmed%20order.svg'
          }
          navigateTo={'deliveredorders'}
          paramName={'DELIVERED'}
        />
      </SuccessBottomSheet>
    </ImageBackground>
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
    color: '#000000',
    fontWeight: '700',
  },
    dropdown1: {
    width: SCREEN_WIDTH / 2.4,
    height: 40,
    backgroundColor: '#E7E7E7',
    paddingHorizontal: 10,
    alignSelf: 'center',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C9C9C9',
    marginTop: 8,
  },
  FilterContainer: {
     height: 40,
    width: SCREEN_WIDTH / 2,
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
    color: '#000',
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
  cancelText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default DispatchOrders;
