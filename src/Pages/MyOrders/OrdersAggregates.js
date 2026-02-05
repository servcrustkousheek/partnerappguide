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
  RefreshControl,
} from 'react-native';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {
  CancelOrder,
  DismissBottomSheet,
  EmptyPlacedOrders,
  GetALLOrders,
  GetmoreData,
  GetSingleOrderDetails,
  IsTabPressed,
} from '../../Redux/slices/SalesSlice';

import LoadingScreen from '../../Components/LoadingScreen';
import BottomSheet from '../../Components/BottomSheet';
import {SvgUri} from 'react-native-svg';
import Card from '../../Components/Card';
import {SCREEN_HEIGHT, SCREEN_WIDTH} from '../../Utils/Dimensions';
import Button from '../../Components/Button';
import DatePicker from 'react-native-date-picker';
import {Dropdown} from 'react-native-element-dropdown';
import {OrderStatus, PaymentMode, PayStatus} from '../../Utils/Status';
import moment from 'moment';
import DaySelectionBottomSheet from '../Sales/OnlineSales/OrdersBottomsSheets/DaySelectionBottomSheet';
import CancelOrderModal from '../../Components/CancelModal';
import {useBottomSheet, useBottomSheetModal} from '@gorhom/bottom-sheet';
import RenderItems from './RenderItems/RenderItems';
import PlacedIndiviualOrder from './OrderBottomSheets.js/PlacedIndiviualOrder';
import ConfirmedIndiviualOrder from './OrderBottomSheets.js/ConfirmedIndiviualOrder';
import DispatchIndiviualOrder from './OrderBottomSheets.js/DispatchIndiviualOrder';
import DeliverdIndiviualOrder from './OrderBottomSheets.js/DeliverdIndiviualOrder';
import DisputedindiviualOrder from './OrderBottomSheets.js/DisputedindiviualOrder';
import DeliveryUnderReivewindiviualOrder from './OrderBottomSheets.js/DeliveryUnderReivewindiviualOrder';
import AwaitingPaymentindiviualOrder from './OrderBottomSheets.js/AwaitingPaymentindiviualOrder';
import CancelledIndiviualOrder from './OrderBottomSheets.js/CancelledIndiviualOrder';
import UnpaidIndiviualOrder from './OrderBottomSheets.js/UnpaidIndiviualOrder';

const OrdersAggregates = props => {
  const {AuthUser, userDetails, BranchesCount} = useSelector(
    state => state.Auth,
  );

  const {branchesList, branchId} = useSelector(state => state.Dash);

  const {
    GetAllOrders,
    isLoading,
    moreData,
    SingleOrderDetails,
    isBottomSheetDismissed,
    isTabPressed,
  } = useSelector(state => state.Sale);
  const dispatch = useDispatch();
  const [page, SetPage] = useState(1);
  const [startDate, setStartDate] = useState(moment());
  const [endDate, setEndDate] = useState(moment());
  const [isStartDatePickerOpen, setStartDatePickerOpen] = useState(false);
  const [isEndDatePickerOpen, setEndDatePickerOpen] = useState(false);
  const [orderStatus, setOrderStatus] = useState(null);
  const [orderStatusText, setOrderStatusText] = useState(null);
  const [paymentMode, setPaymentMode] = useState(null);
  const [orderInput, setOrderInput] = useState('');
  const [dateSelected, setDateSelected] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation();
  const bottomSheetModalRef = useRef(null);
  const FilterBottomSheetModalRef = useRef(null);
  const [refreshing, setRefreshing] = useState(false);
  const {dismissAll} = useBottomSheetModal();
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectFilterBranch, setFilterBranch] = useState(null);
  const [customerType, setCustomerType] = useState('b2c');
  const customerTypeData = [
  {label: 'B2B', value: 'b2b'},
  {label: 'B2C', value: 'b2c'},
  {label: 'E2C', value: 'e2c'},
];

  const handleDropdownChange = value => {
    setSelectedBranch(value);
  };
  const handleFilterDropdownChange = value => {
    setFilterBranch(value);
  };

  useEffect(() => {
    // If no branches exist, set default branchId from branchCount
    if (!branchesList || branchesList.length === 0) {
      setSelectedBranch(BranchesCount[0]?.branchId || null);
    }
  }, [branchesList, BranchesCount]);

  const payload = useMemo(
    () => ({
      companyId: userDetails?.['custom:companyId'],
      branchId: selectedBranch ? selectedBranch : branchId ? branchId : null,
      currentPage: page,
      limit: 10,
      categoryType: 'stoneaggregate',
      dateFilterBasedOn: 'createdAt',
      viewAs: 'AsTable',
      toggleStatus: true,
      startDate: dateSelected ? moment(startDate).format('YYYY-MM-DD') : null,
      endDate: dateSelected ? moment(endDate).format('YYYY-MM-DD') : null,
      orderStatus: orderStatusText === 'All' ? null : orderStatusText || null,
      paymentStatus: orderStatus === 'All' ? null : orderStatus || null,
      customerType: customerType || null,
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
      selectedBranch,
      dateSelected,
      startDate,
      endDate,
      orderStatus,
      orderStatusText,
      customerType,
      paymentMode,
      orderInput,
    ],
  );
  const handleGetDataInitial = async () => {
    dispatch(EmptyPlacedOrders());
    SetPage(1);
    dispatch(DismissBottomSheet(false));
    dispatch(IsTabPressed(false));

    if (page === 1) {
      console.log(payload, 'initial payload');
      dispatch(
        GetALLOrders(
          'orders/ordersAlongWithPaginationAndFilters',
          {...payload, currentPage: 1},
          'default',
          1,
        ),
      );
    }
    setRefreshing(false);
  };

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    dispatch(EmptyPlacedOrders());
    SetPage(1);

    try {
      const response = await dispatch(
        GetALLOrders(
          'orders/ordersAlongWithPaginationAndFilters',
          {...payload, currentPage: 1},
          'default',
          1,
        ),
      );

      if (response?.status === 'SUCCESS') {
        setRefreshing(false);
      } else {
        console.log('Failed to confirm order');
      }
    } catch (error) {
      console.error('Error confirming order:', error);
      setRefreshing(false);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      handleGetDataInitial();
    }, [isBottomSheetDismissed, selectedBranch, isTabPressed]),
  );
  useEffect(() => {
    if (page > 1 && moreData) {
      console.log(payload, 'payload');
      dispatch(
        GetALLOrders(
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

  const handleAddSingleItem = useCallback(el => {
    console.log('el in handleAddSingleItem', el);

    console.log(
      'dispatching GetSingleOrderDetails 1212',
      GetSingleOrderDetails,
    );
    dispatch(GetSingleOrderDetails(el));
    console.log(
      'dispatching GetSingleOrderDetails 1212',
      GetSingleOrderDetails(el),
    );

    console.log('dispatching GetSingleOrderDetails 1212', SingleOrderDetails);
    console.log(
      'dispatching GetSingleOrderDetails 1212',
      GetSingleOrderDetails(),
    );
    bottomSheetModalRef.current?.present(); // Open the bottom sheet
    // Adding a slight delay can help
  }, []);

  const renderItem = useCallback(
    ({item, index}) => {
      return (
        <RenderItems
          item={item}
          index={index}
          handleAddSingleItem={handleAddSingleItem}
        />
      );
    },
    [GetAllOrders],
  );

  const ApplyFilter = () => {
    dispatch(EmptyPlacedOrders());
    SetPage(1);
    dispatch(GetmoreData(true));
    console.log(payload);
    dispatch(
      GetALLOrders(
        'orders/ordersAlongWithPaginationAndFilters',
        {...payload, branchId: selectFilterBranch, currentPage: 1},
        'default',
        1,
      ),
    );
  };

  const clearFilters = () => {
    dispatch(EmptyPlacedOrders());
    SetPage(1);
    dispatch(GetmoreData(true));
    setDateSelected(false);
    setOrderStatusText('');
    setOrderInput('');
    setPaymentMode(null);
    setOrderStatus(null);
    setStartDate(moment());
    setEndDate(moment());
    setFilterBranch(null);
    setCustomerType('b2c');

    dispatch(
      GetALLOrders(
        'orders/ordersAlongWithPaginationAndFilters',
        {
          ...payload,
          currentPage: 1,
          startDate: null,
          endDate: null,
          orderStatus: null,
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
        {GetAllOrders?.length > 0 && moreData ? (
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
              No Data found
            </Text>
          </View>
        )}
      </>
    );
  };
  if (isLoading && page === 1) {
    return <LoadingScreen loading={isLoading} />;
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
        setModalVisible(true);
        setTimeout(() => {
          setModalVisible(false);
          dispatch(DismissBottomSheet(true));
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

  const dropdownData = [
    {label: 'All', value: null}, // Default option
    ...(branchesList
        ?.filter(branch => branch.categoryType === "stoneaggregate")
      ?.map(branch => ({
      label: branch.branchName,
      value: branch.id,
    })) || []),
  ];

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
        {branchesList && branchesList.length > 1 && (
          <View>
            <Dropdown
              style={styles.dropdown1}
              data={dropdownData}
              labelField="label"
              valueField="value"
              value={selectedBranch}
              onChange={item => handleDropdownChange(item.value)}
              placeholder="Select Branch"
            />
          </View>
        )}
        <TouchableOpacity
          style={[
            styles.FilterContainerfullWidth,
            branchesList && branchesList.length > 1 && styles.FilterContainer,
          ]}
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
      </View>
      <View>
        <FlatList
          data={GetAllOrders}
          style={{marginTop: 16}}
          keyExtractor={(item, index) =>
            item?.id ? `item-${item.id}` : `index-${index}`
          }
          renderItem={renderItem}
          contentContainerStyle={{paddingBottom: 150}}
          onEndReached={GetAllOrders?.length > 0 ? moreLoadData : null}
          onEndReachedThreshold={0.5}
          ListFooterComponent={moreData ? FooterLoader : null}
          refreshControl={
            <RefreshControl
              colors={['#298573']}
              tintColor="#298573"
              title="Pull to refresh"
              titleColor="#298573"
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
        />
      </View>
      {/* Showing Single Order Details Bottom sheet */}

      {
        <BottomSheet ref={bottomSheetModalRef}>
          {SingleOrderDetails?.orderStatus === 'PLACED' && (
            <PlacedIndiviualOrder setModalVisible={setModalVisible} />
          )}
          {SingleOrderDetails?.orderStatus === 'CONFIRMED' && (
            <>
              <ConfirmedIndiviualOrder setModalVisible={setModalVisible} />

              
            </>
          )}

          {SingleOrderDetails?.orderStatus === 'DISPATCHED' && (
            <DispatchIndiviualOrder />
          )}
          {SingleOrderDetails?.orderStatus === 'DELIVERED' && (
            <>
              <DeliverdIndiviualOrder />
            </>
          )}

          {SingleOrderDetails?.orderStatus === 'DISPUTED' && (
            <>
              <DisputedindiviualOrder />
            </>
          )}

          {SingleOrderDetails?.orderStatus === 'TRANSFERDENIED' && (
            <>
              <UnpaidIndiviualOrder />
            </>
          )}
          {SingleOrderDetails?.orderStatus === 'TIMEDAUTO' && (
            <>
              <UnpaidIndiviualOrder />
            </>
          )}
          {SingleOrderDetails?.orderStatus === 'AWAITCUSCONFIRM' && (
            <>
              <UnpaidIndiviualOrder />
            </>
          )}

          {SingleOrderDetails?.orderStatus === 'TRANSFERRED' && (
            <>
              <UnpaidIndiviualOrder />
            </>
          )}

          {SingleOrderDetails?.orderStatus === 'DELIVERYUNDERREVIEW' && (
            <>
              <DeliveryUnderReivewindiviualOrder />
            </>
          )}
             {SingleOrderDetails?.orderStatus === 'AWAITINGPAYMENT' && (
            <>
              <AwaitingPaymentindiviualOrder/>
            </>
          )}

          {SingleOrderDetails?.orderStatus === 'UNPAID' && (
            <UnpaidIndiviualOrder />
          )}
          {(SingleOrderDetails?.orderStatus === 'CANCELLEDBYADMIN' ||
            SingleOrderDetails?.orderStatus === 'CANCELLEDBYADMIN' ||
            SingleOrderDetails?.orderStatus === 'CANCELLEDBYSERVCRUST' ||
            SingleOrderDetails?.orderStatus === 'CANCELLEDBYSYSTEM' ||
            SingleOrderDetails?.orderStatus === 'CANCELLEDBYCUSTOMER') && (
            <CancelledIndiviualOrder />
          )}
        </BottomSheet>
      }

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

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Order Status</Text>
            <Dropdown
              style={styles.dropdown}
              data={OrderStatus}
              labelField="label"
              valueField="value"
              placeholder="Select Order Status"
              placeholderTextColor="#C0C0C0"
              value={orderStatusText}
              dropdownPosition="top"
              onChange={item => setOrderStatusText(item.value)}
            />
          </View>
          <View style={styles.fieldContainer}>
  <Text style={styles.label}>Customer Type</Text>
  <Dropdown
    style={styles.dropdown}
    data={customerTypeData}
    labelField="label"
    valueField="value"
    placeholder="Select Customer Type"
    value={customerType}
    dropdownPosition="top"
    onChange={item => setCustomerType(item.value)}
  />
</View>

          {/* Order Status Dropdown */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>payment Status</Text>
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
          {branchesList && branchesList.length > 1 && (
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Select Branch</Text>
              <Dropdown
                style={styles.dropdown}
                data={dropdownData}
                labelField="label"
                valueField="value"
                placeholder="Select Branch"
                value={selectFilterBranch}
                dropdownPosition="top"
                onChange={item => handleFilterDropdownChange(item.value)}
              />
            </View>
          )}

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
    color: '#000000',
    fontWeight: '700',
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
  FilterContainerfullWidth: {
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
    marginHorizontal: 8,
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
    color: '#000',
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
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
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
});

export default OrdersAggregates;
