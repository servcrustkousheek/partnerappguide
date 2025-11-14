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
  Platform,
  Linking,
  Image,
} from 'react-native';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {
  CancelOrder,
  DismissBottomSheet,
  EmptyPlacedOrders,
  GetConfirmedOrders,
  GetmoreData,
  GetQuantitybasedOrders,
  GetSingleOrderDetails,
  GetVehiclesByBranchId,
} from '../../../Redux/slices/SalesSlice';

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
import RenderConfirmedItems from './RenderPages/RenderConfirmedItems';
import CancelOrderModal from '../../../Components/CancelModal';
import AddTrip from './OrdersBottomsSheets/AddTrip';
import {useBottomSheetModal} from '@gorhom/bottom-sheet';
import ManualDCNumber from './OrdersBottomsSheets/ManualDCNumber';
import CallButtons from '../../../Components/CallButtons';
import {storeDateRange} from '../../../Redux/slices/DashboardSlice';

const ConfirmedOrders = ({route}) => {
  const {AuthUser, userDetails} = useSelector(state => state.Auth);
  const {
    ConfirmedOrders,
    isLoading,
    moreData,
    SingleOrderDetails,
    isBottomSheetDismissed,
  } = useSelector(state => state.Sale);
  const {branchId, selectedBranch, dateRange} = useSelector(
    state => state.Dash,
  );
  const dispatch = useDispatch();
  const {dismissAll} = useBottomSheetModal();
  const {name} = route.params;
  const [page, SetPage] = useState(1);
  const [openSheet, setOpenSheet] = React.useState(false);
  const [startDate, setStartDate] = useState(moment());
  const [endDate, setEndDate] = useState(moment());
  const [isStartDatePickerOpen, setStartDatePickerOpen] = useState(false);
  const [isEndDatePickerOpen, setEndDatePickerOpen] = useState(false);
  const [orderStatus, setOrderStatus] = useState(null);
  const [paymentMode, setPaymentMode] = useState(null);
  const [orderInput, setOrderInput] = useState('');
  const [dateSelected, setDateSelected] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const bottomSheetModalRef = useRef(null);
  const FilterBottomSheetModalRef = useRef(null);
  const OpenAddTripBottomSheetModalRef = useRef(null);
  const [load, setLoad] = useState(false);
  const DispatchBottomSheetModalRef = useRef(null);

  const navigation = useNavigation();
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
      orderInput,
    ],
  );

  useFocusEffect(
    useCallback(() => {
      dispatch(EmptyPlacedOrders());
      dismissAll();
      dispatch(DismissBottomSheet(false));
      SetPage(1);
      if (page === 1) {
        dispatch(
          GetConfirmedOrders(
            'orders/ordersAlongWithPaginationAndFilters',
            {...payload, currentPage: 1},
            'default',
            1,
          ),
        );
      }
    }, [isBottomSheetDismissed]),
  );

  useEffect(() => {
    if (page > 1 && moreData && !isLoading) {
      dispatch(
        GetConfirmedOrders(
          'orders/ordersAlongWithPaginationAndFilters',
          payload,
          'default',
          page,
        ),
      );
    }
  }, [page]);

  const moreLoadData = () => {
    if (moreData) {
      SetPage(page + 1);
    }
  };

  const renderItem = useCallback(
    ({item, index}) => {
      if (!item) return null;
      return (
        <RenderConfirmedItems
          item={item}
          index={index}
          handleAddSingleItem={handleAddSingleItem}
        />
      );
    },
    [ConfirmedOrders],
  );
  const handleAddSingleItem = useCallback(el => {
    console.log('el in handleAddSingleItem 178', el);

    dispatch(GetSingleOrderDetails(el));
    bottomSheetModalRef.current?.present(); // Open the bottom sheet
    // Adding a slight delay can help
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
    t;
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
      GetConfirmedOrders(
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
      GetConfirmedOrders(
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

    dismissAll();
  };

  console.log('ConfirmedOrders', ConfirmedOrders?.length);

  const FooterLoader = () => {
    return (
      <>
        {ConfirmedOrders?.length > 0 && moreData ? (
          <View style={{marginTop: 5}}>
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
              allowFontScaling={false}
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

  const FooterLoadernew = () => {
    if (isLoading) {
      return (
        <View style={{marginTop: 5}}>
          <ActivityIndicator size={24} color="#fff" />
        </View>
      );
    }

    if (!ConfirmedOrders || ConfirmedOrders.length === 0) {
      return (
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 20,
            height: 40,
          }}>
          <Text
            allowFontScaling={false}
            style={{
              fontSize: 16,
              color: '#FFF',
              fontWeight: '500',
            }}>
            No Data Found
          </Text>
        </View>
      );
    }

    if (moreData) {
      return (
        <View style={{marginTop: 5}}>
          <ActivityIndicator size={24} color="#fff" />
        </View>
      );
    }

    return (
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 20,
          height: 40,
        }}>
        <Text
          allowFontScaling={false}
          style={{
            fontSize: 16,
            color: '#FFF',
            fontWeight: '500',
          }}>
          No More Data Found
        </Text>
      </View>
    );
  };

  if (isLoading && page === 1) {
    return <LoadingScreen />;
  }
  const handleCancelOrder = async reason => {
    try {
      const response = await dispatch(
        CancelOrder(
          '/orders',
          {
            ...SingleOrderDetails,
            orderStatus: 'CANCELLEDBYADMIN',
            notes: reason,
          },
          'default',
        ),
      );

      if (response?.status === 'SUCCESS') {
        setModalVisible(false);
        setTimeout(() => {
          setModalVisible(false);
          navigation.navigate('cancelledorders', {name: 'CANCELLEDBYADMIN'});
        }, 200);
        dismissAll();
      } else {
        console.log('Failed to confirm order');
        setModalVisible(false);
      }
    } catch (error) {
      setModalVisible(false);
      console.error('Error confirming order:', error);
    } finally {
      setModalVisible(false);
    }
  };
  const handleOpenTripSheet = async () => {
    setLoad(true);
    console.log('SingleOrderDetails :: ', SingleOrderDetails);

    try {
      const response = await dispatch(
        GetVehiclesByBranchId(
          `vehicleBranchMapping/availableVehiclesBasedOnBranchForStone/${SingleOrderDetails?.branchId}`,
          {quantityValue: SingleOrderDetails?.quantityValue},
          'default',
        ),
      );
      console.log('VEHICLE DROP DOWN IN THE CONFIRMED ORDERS ::', response);
      if (response?.status === 'SUCCESS') {
        setLoad(false);
        console.log('vehicle List :: ', response.data);
        OpenAddTripBottomSheetModalRef?.current?.present();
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
  const handleDispatch = () => {
    // Dispatch your action here
    DispatchBottomSheetModalRef?.current?.present();
    dispatch(
      GetQuantitybasedOrders(
        `orders/validateQtyDiff/${SingleOrderDetails?.id}`,
        null,
        'default',
      ),
    );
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
      <TouchableOpacity
        style={styles.FilterContainer}
        onPress={() => FilterBottomSheetModalRef?.current?.present()}>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
          <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Filter%20Black.svg'
            }
          />
          <Text allowFontScaling={false}>Filter</Text>
        </View>
        <SvgUri
          uri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Drop%20Down.svg'
          }
        />
      </TouchableOpacity>
      <View>
        <FlatList
          data={ConfirmedOrders || []}
          style={{marginTop: 16}}
          keyExtractor={(item, index) =>
            item?.id ? `item-${item.id}` : `index-${index}`
          }
          renderItem={renderItem}
          contentContainerStyle={{paddingBottom: 80}}
          onEndReached={ConfirmedOrders?.length > 0 ? moreLoadData : null} // Ensure it's only triggered when data exists
          onEndReachedThreshold={0.5}
          ListFooterComponent={moreData ? <FooterLoader /> : null}
        />
      </View>
      {/* Showing Single Order Details Bottom sheet */}
      <BottomSheet ref={bottomSheetModalRef}>
        {
          SingleOrderDetails?.tripDetails?.length > 0 &&
          SingleOrderDetails?.tripDetails[0]?.vehicleNumber &&
          SingleOrderDetails?.tripDetails[0]?.driverContactNumber ? (
            <View
              style={{flexDirection: 'row', justifyContent: 'space-between'}}>
              <View style={styles.container}>
                <Text allowFontScaling={false} style={styles.largeText}>
                  Trip Details
                </Text>
                <Text allowFontScaling={false}>{SingleOrderDetails?.id}</Text>
                <View style={{marginTop: 10, flexDirection: 'row', gap: 5}}>
                  <SvgUri
                    uri={
                      'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/vehicle.svg'
                    }
                    height={20}
                    width={20}
                  />
                  <Text allowFontScaling={false} style={styles.textTrip}>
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
                  <Text allowFontScaling={false} style={styles.textTrip}>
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
                  <Text allowFontScaling={false} style={styles.textTrip}>
                    {SingleOrderDetails?.tripDetails[0]?.driverContactNumber}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={{paddingHorizontal: 20}}
                onPress={handleOpenTripSheet}>
                {load ? (
                  <ActivityIndicator size={24} color={'#000000'} />
                ) : (
                  <SvgUri
                    uri={
                      'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Edit.svg'
                    }
                  />
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.container}>
                <Text allowFontScaling={false} style={styles.largeText}>
                  {SingleOrderDetails?.id}
                </Text>
                <View style={styles.innerContainer}>
                  <Text allowFontScaling={false} style={styles.productText}>
                    {SingleOrderDetails?.productName}
                  </Text>
                  <View style={styles.verticalLine} />
                  <Text allowFontScaling={false} style={styles.productText}>
                    {SingleOrderDetails?.qtyStr}
                  </Text>
                  <View style={styles.verticalLine} />
                  <Text allowFontScaling={false} style={styles.productText}>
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
                  <Text allowFontScaling={false} style={styles.totalText}>
                    Net Receivable:{' '}
                    <Text allowFontScaling={false} style={styles.priceText}>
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
                  }}>
                  <SvgUri
                    uri={
                      'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Net%20banking.svg'
                    }
                    height={24}
                    width={24}
                  />
                  <Text allowFontScaling={false} style={styles.bankText}>
                    Net Banking
                  </Text>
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
                  <Text allowFontScaling={false} style={styles.bankText}>
                    UPI
                  </Text>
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
                    style={{height: 26, width: 26}}
                  />
                  <Text allowFontScaling={false} style={styles.bankText}>
                    Pay on Delivery
                  </Text>
                </View>
              )}
            </>
          )

          // : (
          //   <>
          //     <View style={styles.container}>
          //       <Text allowFontScaling={false} style={styles.largeText}>
          //         {SingleOrderDetails?.id}
          //       </Text>
          //       <View style={styles.innerContainer}>
          //         <Text allowFontScaling={false} style={styles.productText}>
          //           {SingleOrderDetails?.productName}
          //         </Text>
          //         <View style={styles.verticalLine} />
          //         <Text allowFontScaling={false} style={styles.productText}>
          //           {SingleOrderDetails?.qtyStr}
          //         </Text>
          //         <View style={styles.verticalLine} />
          //         <Text allowFontScaling={false} style={styles.productText}>
          //           {SingleOrderDetails?.distance} Kms
          //         </Text>

          //         <TouchableOpacity
          //           // onPress={handleMapPress}>
          //           onPress={() => {
          //             openMapsApp(
          //               SingleOrderDetails?.sourceAddressLat, // Add source latitude
          //               SingleOrderDetails?.sourceAddressLng, // Add source longitude
          //               SingleOrderDetails?.destinationAddressLat,
          //               SingleOrderDetails?.destinationAddressLng,
          //             );
          //           }}>
          //           <Image
          //             source={{
          //               uri: 'https://cdn4.iconfinder.com/data/icons/small-n-flat/24/map-marker-512.png',
          //             }}
          //             style={{height: 24, width: 24}}
          //             resizeMode="contain"
          //           />
          //         </TouchableOpacity>
          //       </View>
          //       <View style={styles.totalContainer}>
          //         <Text allowFontScaling={false} style={styles.totalText}>
          //           Net Receivable:{' '}
          //           <Text allowFontScaling={false} style={styles.priceText}>
          //             ₹{' '}
          //             {SingleOrderDetails?.reasonForModify === null
          //               ? SingleOrderDetails?.netPaymentAdj
          //               : SingleOrderDetails?.revNetPaymentAdj}
          //           </Text>
          //         </Text>
          //       </View>
          //     </View>
          //     {SingleOrderDetails?.paymentMode === 'OTHERS' && (
          //       <View
          //         style={{
          //           paddingHorizontal: 25,
          //           marginTop: 10,
          //           flexDirection: 'row',
          //           gap: 2,
          //         }}>
          //         <SvgUri
          //           uri={
          //             'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Net%20banking.svg'
          //           }
          //           height={24}
          //           width={24}
          //         />
          //         <Text allowFontScaling={false} style={styles.bankText}>
          //           Net Banking
          //         </Text>
          //       </View>
          //     )}
          //     {SingleOrderDetails?.paymentMode === 'UPI' && (
          //       <View
          //         style={{
          //           paddingHorizontal: 25,
          //           marginTop: 10,
          //           flexDirection: 'row',
          //           gap: 2,
          //         }}>
          //         <SvgUri
          //           uri={
          //             'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Upi.svg'
          //           }
          //           style={{height: 24, width: 24}}
          //         />
          //         <Text allowFontScaling={false} style={styles.bankText}>
          //           UPI
          //         </Text>
          //       </View>
          //     )}
          //     {SingleOrderDetails?.paymentMode === 'PAYONDELIVERY' && (
          //       <View
          //         style={{
          //           paddingHorizontal: 25,
          //           marginTop: 10,
          //           flexDirection: 'row',
          //           gap: 2,
          //         }}>
          //         <SvgUri
          //           uri={
          //             'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/POD.svg'
          //           }
          //           style={{height: 26, width: 26}}
          //         />
          //         <Text allowFontScaling={false} style={styles.bankText}>
          //           Pay on Delivery
          //         </Text>
          //       </View>
          //     )}
          //   </>
          // )
        }

        <View style={styles.buttons}>
          <CallButtons />
          <Card
            bgColor={'#5372E7'}
            // bgColor={'red'}
            height={72}
            onPress={() =>
              SingleOrderDetails?.tripDetails?.length > 0
                ? SingleOrderDetails?.tripDetails[0]?.vehicleNumber &&
                  SingleOrderDetails?.tripDetails[0]?.driverContactNumber
                  ? handleDispatch()
                  : handleOpenTripSheet()
                : handleOpenTripSheet()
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
                <Text allowFontScaling={false} style={styles.buttonText}>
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
                  style={{height: 20, width: 20}}
                />
              </View>
            )}
          </Card>
        </View>
        <View style={{paddingHorizontal: 20}}>
          <Text allowFontScaling={false} style={{fontSize: 14, color: 'red'}}>
            * Expected Delivery Date:{' '}
            <Text allowFontScaling={false} style={{fontSize: 14, color: 'red'}}>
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
              <Text allowFontScaling={false} style={styles.cancelText}>
                Cancel Order
              </Text>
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
              <Text allowFontScaling={false} style={styles.cancelText}>
                Cancel Order
              </Text>
            </Button>
          </View>
        )}
      </BottomSheet>

      {/* Showing Filters Bottom Sheet */}

      <BottomSheet ref={FilterBottomSheetModalRef}>
        <View style={styles.container1}>
          {/* Title */}
          <Text allowFontScaling={false} style={styles.title}>
            Filter
          </Text>

          {/* Start Date */}
          <View style={styles.fieldContainer}>
            <Text allowFontScaling={false} style={styles.label}>
              Start Date
            </Text>
            <TouchableOpacity
              style={styles.datePicker}
              onPress={() => setStartDatePickerOpen(true)}>
              <Text allowFontScaling={false}>
                {startDate.format('YYYY-MM-DD')}
              </Text>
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
            <Text allowFontScaling={false} style={styles.label}>
              End Date
            </Text>
            <TouchableOpacity
              style={styles.datePicker}
              onPress={() => setEndDatePickerOpen(true)}>
              <Text allowFontScaling={false}>
                {endDate.format('YYYY-MM-DD')}
              </Text>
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
            <Text allowFontScaling={false} style={styles.label}>
              Order ID
            </Text>
            <TextInput
              style={styles.input}
              value={orderInput}
              placeholder="Enter Order ID"
              onChangeText={value => setOrderInput(value)}
            />
          </View>

          {/* Order Status Dropdown */}
          <View style={styles.fieldContainer}>
            <Text allowFontScaling={false} style={styles.label}>
              Payment Status
            </Text>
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
            <Text allowFontScaling={false} style={styles.label}>
              Payment Mode
            </Text>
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
            <Text
              allowFontScaling={false}
              style={styles.closeButtonText('#FFFFFF')}>
              Submit
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.closeButton} onPress={clearFilters}>
            <Text
              allowFontScaling={false}
              style={styles.closeButtonText('#000000')}>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </BottomSheet>
      {/* Add Trip and Edit Trip */}
      <BottomSheet ref={OpenAddTripBottomSheetModalRef}>
        <AddTrip
          title={
            SingleOrderDetails?.tripDetails?.length > 0
              ? SingleOrderDetails?.tripDetails[0]?.vehicleNumber &&
                SingleOrderDetails?.tripDetails[0]?.driverContactNumber
                ? 'Edit Trip'
                : 'Add Trip'
              : 'Add Trip'
          }
        />
      </BottomSheet>

      {/* Manual Dc Number BottomSheet */}
      <BottomSheet ref={DispatchBottomSheetModalRef}>
        <ManualDCNumber />
      </BottomSheet>

      {isModalVisible && (
        <CancelOrderModal
          isVisible={isModalVisible}
          onClose={() => setModalVisible(false)}
          onConfirm={handleCancelOrder} // This will be called when the user presses "YES"
        />
      )}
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
    color: '#000',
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

export default ConfirmedOrders;
