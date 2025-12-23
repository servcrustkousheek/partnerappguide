import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  ActivityIndicator,
} from 'react-native';
import React, {useEffect, useState} from 'react';

import {Calendar} from 'react-native-calendars';
import moment from 'moment';

import {useSelector} from 'react-redux';
import {SvgUri} from 'react-native-svg';
import { PostDataRequest } from '../Utils/APIKit';
import { useNavigation } from '@react-navigation/native';
import { handleApiError } from '../ErrorScreens/HandleErrors';

const PaymentRecieved = ({route}) => {
  const {userDetails} = useSelector(state => state.Auth);
  const [activeTab, setActiveTab] = useState('aggregates');
  const [parsedOrders, setParsedOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(null);
  const navigation = useNavigation();

  // Date range state
  const [dateRange, setDateRange] = useState({
    startDate: moment().subtract(3, 'days').format('YYYY-MM-DD'),
    endDate: moment().format('YYYY-MM-DD'),
  });

  // Get companyId from user details
  const companyId = userDetails?.['custom:companyId'];

  // Get API parameters based on active tab
  const getApiParams = (startDate, endDate) => {
    const baseParams = {
      requestPaymentPageFor: 'RECEIVED',
      startDate: startDate,
      endDate: endDate,
    };

    if (activeTab === 'aggregates') {
      return {
        ...baseParams,
        categoryType: 'stoneaggregate',
        referenceType: 'company',
      };
    } else {
      // logistics tab
      return {
        ...baseParams,
        categoryType: 'stoneaggregate',
        referenceType: 'logistics',
      };
    }
  };

  // Fetch payment details
  const fetchPaymentDetails = async (startDate, endDate) => {
    if (!companyId) {
      console.error('Company ID not found');
      return;
    }

    setLoading(true);
    try {
      const params = getApiParams(startDate, endDate);

      console.log('fetchPaymentDetails params:', params);

      const res = await PostDataRequest(
        'orders/partnerPaymentDetailedOrders',
        params,
        'default',
      );

      if (res && (res.status === 200 || res.status === 201)) {
        console.log('paymentReceivedOrders', res.data);

        if (res.data) {
          let ordersData = res.data;

          // Parse the data if it's a string
          if (typeof ordersData === 'string') {
            ordersData = JSON.parse(ordersData);
          }

          // Convert object to array
          if (ordersData && typeof ordersData === 'object' && !Array.isArray(ordersData)) {
            const ordersArray = Object.entries(ordersData).map(([orderId, orderDetails]) => ({
              id: orderId,
              ...orderDetails,
            }));
            setParsedOrders(ordersArray);
          } else if (Array.isArray(ordersData)) {
            setParsedOrders(ordersData);
          } else {
            setParsedOrders([]);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching payment details:', err);
       handleApiError(err, 'Error fetching aggregate types');
      setParsedOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount and when date range or activeTab changes
  useEffect(() => {
    console.log('Payment received page loaded');
    fetchPaymentDetails(dateRange.startDate, dateRange.endDate);
  }, [dateRange, companyId, activeTab]);

  // Handle calendar date selection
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

      setTempStartDate(null);
      setShowCalendar(false);
    }
  };

  // Render individual order card
  const renderOrderCard = ({item}) => (
    <TouchableOpacity style={styles.cardContainer} activeOpacity={0.7}>
      <View style={styles.iconContainer}>
        <View style={styles.iconCircle}>
          {activeTab === 'aggregates' ? (
            <SvgUri
              uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/circle-check-big.svg"
              height={32}
              width={32}
            />
          ) : (
            <SvgUri
              uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/tipper%20loaded.svg"
              height={32}
              width={32}
            />
          )}
        </View>
      </View>

      <View style={styles.contentContainer}>
        <Text style={styles.orderId}>{item.id}</Text>
        <Text style={styles.date}>{item.createdAt}</Text>
      </View>

      <TouchableOpacity
        onPress={() =>
          navigation.navigate('PaymentrecievedAgreegate', {
            PaymentrecievedId: item.id,
            Catogerytype: activeTab,
                    })
        }>
        <View style={styles.amountContainer}>
          <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/back.svg'
            }
            height={20}
            width={20}
            style={{
              transform: [{rotate: '180deg'}],
            }}
          />
        </View>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  // Render calendar modal
  const renderCalendarModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showCalendar}
      onRequestClose={() => {
        setShowCalendar(false);
        setTempStartDate(null);
      }}>
      <View style={styles.modalContainer}>
        <View style={styles.calendarContainer}>
          <Calendar
            onDayPress={onDayPress}
            markedDates={{
              [dateRange.startDate]: {
                startingDay: true,
                color: '#298573',
                textColor: 'white',
              },
              [dateRange.endDate]: {
                endingDay: true,
                color: '#298573',
                textColor: 'white',
              },
              ...(tempStartDate && {
                [tempStartDate]: {
                  startingDay: true,
                  color: '#298573',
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
            }}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      {/* Date Range Selector */}
      <View style={styles.dateSelector}>
        <TouchableOpacity
          style={styles.dateRange}
          onPress={() => setShowCalendar(true)}>
          <Text style={styles.dateRangeText}>
            {`${moment(dateRange.startDate).format('DD/MM/YY')} - ${moment(
              dateRange.endDate,
            ).format('DD/MM/YY')}`}
          </Text>
          <SvgUri
            uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Calendar.svg"
            height={18}
            width={18}
          />
        </TouchableOpacity>
      </View>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'aggregates' && styles.tabButtonActive,
          ]}
          onPress={() => setActiveTab('aggregates')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'aggregates' && styles.tabTextActive,
            ]}>
            Aggregates
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'logistics' && styles.tabButtonActive,
          ]}
          onPress={() => setActiveTab('logistics')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'logistics' && styles.tabTextActive,
            ]}>
            Logistics
          </Text>
        </TouchableOpacity>
      </View>

      {/* Loading Indicator */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#298573" />
        </View>
      )}

      {/* Orders List */}
      {!loading && parsedOrders.length > 0 ? (
        <FlatList
          data={parsedOrders}
          renderItem={renderOrderCard}
          keyExtractor={(item, index) => item.id || index.toString()}
          scrollEnabled={true}
          contentContainerStyle={styles.listContainer}
        />
      ) : !loading ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No orders found</Text>
        </View>
      ) : null}

      {/* Calendar Modal */}
      {renderCalendarModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  dateSelector: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: '#fff',
  },
  dateRange: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    justifyContent: 'space-between',
    backgroundColor: '#f9f9f9',
  },
  dateRangeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tabButton: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 30,
    backgroundColor: '#e8e8e8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#4a8a7a',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tabTextActive: {
    color: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },
  cardContainer: {
    flexDirection: 'row',
    backgroundColor: '#26C485',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  iconContainer: {
    marginRight: 16,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#1a5a4a',
    fontWeight: '500',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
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
    backgroundColor: '#298573',
    borderRadius: 5,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default PaymentRecieved;