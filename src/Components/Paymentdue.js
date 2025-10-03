import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useRoute } from '@react-navigation/native';
import moment from 'moment';
import { SvgUri } from 'react-native-svg';
import LinearGradient from 'react-native-linear-gradient';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../Utils/Dimensions';
import Container from '../Components/Container';

const PaymentDueScreen = ({route }) => {
  
  // Get data passed from dashboard and parse if it's a string
  const { paymentDueOrders = [] } = route.params || {};
  
  // Parse the data if it's a string
  const parsePaymentDueOrders = () => {
    try {
      if (typeof paymentDueOrders === 'string') {
        return JSON.parse(paymentDueOrders);
      }
      return Array.isArray(paymentDueOrders) ? paymentDueOrders : [];
    } catch (error) {
      console.error('Error parsing payment due orders:', error);
      return [];
    }
  };

  const parsedOrders = parsePaymentDueOrders();
  
  // State management
  const [orders, setOrders] = useState(parsedOrders);
  const [filteredOrders, setFilteredOrders] = useState(parsedOrders);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(null);
  
  // Date filter state - default to one month
  const getDefaultDateRange = () => {
    const endDate = moment().format('YYYY-MM-DD');
    const startDate = moment().subtract(1, 'month').format('YYYY-MM-DD');
    return { startDate, endDate };
  };

  const [dateRange, setDateRange] = useState(getDefaultDateRange());
  
  // Track if date filter has been applied - default to true for one month filter
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(true);

  console.log("payment due screen parsed orders : ", parsedOrders);
  console.log("payment due screen parsed orders type : ", typeof parsedOrders);
  console.log("payment due screen parsed orders length : ", parsedOrders.length);
  console.log("default date range applied : ", getDefaultDateRange());

  // Update orders when the parsed data changes
  useEffect(() => {
    setOrders(parsedOrders);
    // Apply default one month filter if no custom filter is applied
    if (isDateFilterApplied && dateRange.startDate && dateRange.endDate) {
      filterOrdersByDateRange(parsedOrders, dateRange);
    } else {
      setFilteredOrders(parsedOrders);
    }
  }, [paymentDueOrders]);

  useEffect(() => {
    if (isDateFilterApplied && dateRange.startDate && dateRange.endDate) {
      filterOrdersByDate();
    } else {
      // Show all orders when no filter is applied
      setFilteredOrders(orders);
    }
  }, [dateRange, orders, isDateFilterApplied]);

  const filterOrdersByDate = () => {
    if (!orders.length || !dateRange.startDate || !dateRange.endDate) {
      setFilteredOrders(orders);
      return;
    }
    
    const filtered = orders.filter(order => {
      const orderDate = moment(order.createdAt, 'DD-MM-YYYY HH:mm').format('YYYY-MM-DD');
      return moment(orderDate).isBetween(dateRange.startDate, dateRange.endDate, null, '[]');
    });
    
    setFilteredOrders(filtered);
  };

  // Helper function for filtering with custom data
  const filterOrdersByDateRange = (ordersData, range) => {
    if (!ordersData.length || !range.startDate || !range.endDate) {
      setFilteredOrders(ordersData);
      return;
    }
    
    const filtered = ordersData.filter(order => {
      const orderDate = moment(order.createdAt, 'DD-MM-YYYY HH:mm').format('YYYY-MM-DD');
      return moment(orderDate).isBetween(range.startDate, range.endDate, null, '[]');
    });
    
    setFilteredOrders(filtered);
  };

  // Reset to default one month filter
  const resetToDefaultFilter = () => {
    const defaultRange = getDefaultDateRange();
    setDateRange(defaultRange);
    setIsDateFilterApplied(true);
  };

  // Clear date filter function - now shows all data
  const clearDateFilter = () => {
    setDateRange({
      startDate: null,
      endDate: null,
    });
    setIsDateFilterApplied(false);
    setFilteredOrders(orders);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Here you can add logic to refetch data from API if needed
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const onDayPress = day => {
    if (!tempStartDate) {
      setTempStartDate(day.dateString);
    } else {
      const start = moment(tempStartDate);
      const end = moment(day.dateString);

      if (end.isBefore(start)) {
        setDateRange({
          startDate: end.format('YYYY-MM-DD'),
          endDate: start.format('YYYY-MM-DD'),
        });
      } else {
        setDateRange({
          startDate: start.format('YYYY-MM-DD'),
          endDate: end.format('YYYY-MM-DD'),
        });
      }

      setIsDateFilterApplied(true); // Mark that filter has been applied
      setTempStartDate(null);
      setShowCalendar(false);
    }
  };

  const handleOrderPress = (order) => {
    // Navigate to order details or handle order selection
    console.log('Order pressed:', order);
    // navigation.navigate('OrderDetails', { orderId: order.id });
  };

  const renderOrderItem = ({ item, index }) => (
    <TouchableOpacity 
      key={`${item.id}-${index}`}
      onPress={() => handleOrderPress(item)}
      style={styles.orderItem}
    >
      <Container bgColor="#FF6B47" height={80} disabled={true}>
        <View style={styles.orderContent}>
          <View style={styles.orderLeft}>
            <View style={styles.iconContainer}>
              <SvgUri
                uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/tipper%20loaded.svg"
                height={32}
                width={32}
              />
            </View>
            <View style={styles.orderInfo}>
              <Text style={styles.orderId}>{item.id}</Text>
              <Text style={styles.orderDate}>
                {moment(item.createdAt, 'DD-MM-YYYY HH:mm').format('DD-MM-YYYY')}
              </Text>
              {/* {item.payoutToCompany > 0 && (
                <Text style={styles.payoutAmount}>
                  ₹{item.payoutToCompany.toFixed(2)}
                </Text>
              )} */}
            </View>
          </View>
          <View style={styles.orderRight}>
            <SvgUri
              uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/back.svg"
              height={20}
              width={20}
              style={{ transform: [{ rotate: '180deg' }] }}
            />
          </View>
        </View>
      </Container>
    </TouchableOpacity>
  );

  const renderCalendarModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showCalendar}
      onRequestClose={() => {
        setShowCalendar(false);
        setTempStartDate(null);
      }}
    >
      <View style={styles.modalContainer}>
        <View style={styles.calendarContainer}>
          <Calendar
            onDayPress={onDayPress}
            markedDates={{
              ...(dateRange.startDate && {
                [dateRange.startDate]: {
                  startingDay: true,
                  color: '#FF6B47',
                  textColor: 'white',
                },
              }),
              ...(dateRange.endDate && {
                [dateRange.endDate]: {
                  endingDay: true,
                  color: '#FF6B47',
                  textColor: 'white',
                },
              }),
              ...(tempStartDate && {
                [tempStartDate]: {
                  startingDay: true,
                  color: '#FF6B47',
                  textColor: 'white',
                },
              }),
            }}
            markingType={'period'}
          />
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => {
              setShowCalendar(false);
              setTempStartDate(null);
            }}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderDateFilter = () => (
    <View style={styles.dateFilterContainer}>
      <TouchableOpacity
        style={styles.dateFilterButton}
        onPress={() => setShowCalendar(true)}
      >
        <Text style={styles.dateFilterText}>
          {dateRange.startDate && dateRange.endDate
            ? `${moment(dateRange.startDate).format('DD/MM/YY')} - ${moment(dateRange.endDate).format('DD/MM/YY')}`
            : 'Select Date Range'}
        </Text>
        <View style={styles.calendarIconContainer}>
          <SvgUri
            uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Calendar.svg"
            height={18}
            width={18}
          />
        </View>
      </TouchableOpacity>
      
      {/* Filter action buttons */}
      <View style={styles.filterActionsContainer}>
        {/* Reset to 1 month button */}
        <TouchableOpacity
          style={[styles.filterActionButton, styles.defaultFilterButton]}
          onPress={resetToDefaultFilter}
        >
          <Text style={styles.defaultFilterText}>Last Month</Text>
        </TouchableOpacity>

        {/* Clear all filters button */}
        <TouchableOpacity
          style={[styles.filterActionButton, styles.clearFilterButton]}
          onPress={clearDateFilter}
        >
          <Text style={styles.clearFilterText}>Show All</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#FFFFFF', '#5372E7']} style={styles.gradient}>

        {/* Date Filter */}
        {renderDateFilter()}

        {/* Orders Count */}
        <View style={styles.countContainer}>
          <Text style={styles.countText}>
            Total Orders: {filteredOrders.length}
            {isDateFilterApplied 
              ? (dateRange.startDate && dateRange.endDate 
                  ? ` (${moment(dateRange.startDate).format('DD/MM/YY')} - ${moment(dateRange.endDate).format('DD/MM/YY')})` 
                  : ' (Filtered)')
              : ' (All Time)'}
          </Text>
        </View>

        {/* Orders List */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FF6B47" />
          </View>
        ) : filteredOrders.length > 0 ? (
          <FlatList
            style={styles.flatList}
            data={filteredOrders}
            renderItem={renderOrderItem}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            showsVerticalScrollIndicator={true}
            contentContainerStyle={styles.flatListContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#FF6B47']}
                tintColor="#FF6B47"
              />
            }
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={10}
            getItemLayout={(data, index) => (
              {length: 90, offset: 90 * index, index}
            )}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {isDateFilterApplied 
                ? `No payment due orders found${dateRange.startDate && dateRange.endDate 
                    ? ` between ${moment(dateRange.startDate).format('DD/MM/YY')} - ${moment(dateRange.endDate).format('DD/MM/YY')}` 
                    : ' for the selected date range'}`
                : 'No payment due orders found'
              }
            </Text>
          </View>
        )}

        {renderCalendarModal()}
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  dateFilterContainer: {
    paddingHorizontal: 15,
    marginBottom: 15,
    marginTop: 10,
  },
  dateFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  dateFilterText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  calendarIconContainer: {
    padding: 5,
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
  },
  filterActionsContainer: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 10,
  },
  filterActionButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 6,
    flex: 1,
    alignItems: 'center',
  },
  defaultFilterButton: {
    backgroundColor: '#5372E7',
  },
  defaultFilterText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  clearFilterButton: {
    backgroundColor: '#FF6B47',
  },
  clearFilterText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  countContainer: {
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  countText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  flatList: {
    flex: 1,
  },
  flatListContent: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  orderItem: {
    marginBottom: 10,
  },
  orderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  orderLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    marginRight: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  orderDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  payoutAmount: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  orderRight: {
    padding: 5,
  },
  separator: {
    height: 1,
    backgroundColor: 'transparent',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  calendarContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '90%',
  },
  closeButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#FF6B47',
    borderRadius: 5,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default PaymentDueScreen;