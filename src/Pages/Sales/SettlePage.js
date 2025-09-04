import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ScrollView,
  Alert
} from "react-native";
import { PostDataRequest } from "../../Utils/APIKit";
import { SvgUri } from 'react-native-svg';
import { useSelector, useDispatch } from 'react-redux';
import { GetBranchesList } from '../../Redux/slices/DashboardSlice';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { handleApiError } from "../../ErrorScreens/HandleErrors";

const SettlePage = ({ route }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [settleData, setSettleData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const { companyId, branchId } = route.params;
  const navigation = useNavigation();

  // This will run every time the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log('Screen focused - reloading data and clearing search');
      
      // Clear search query
      setSearchQuery('');
      
      // Reload data
      getdatawithFilter();
      
      // Cleanup function (optional) - runs when screen loses focus
      return () => {
        console.log('Screen unfocused');
      };
    }, [companyId, branchId]) // Dependencies that should trigger re-run
  );

  useEffect(() => {
    // This can stay for initial load if needed, but useFocusEffect will handle most cases
    getdatawithFilter();
  }, []);

  // Handle pull-to-refresh
  const onRefresh = useCallback(() => {
    console.log('Pull-to-refresh triggered');
    getdatawithFilter();
  }, []);

  // Format currency
  const formatCurrency = (amount) => {
    const numAmount = parseFloat(amount) || 0;
    return `₹${numAmount.toLocaleString('en-IN')}`;
  };

  const customerOrders = () => {
    Alert.alert("Navigation","going to CustomerOdersdata")
    //customerOrders
  }

  const renderCustomerItem = ({ item }) => (
    <TouchableOpacity style={styles.customerCard} onPress={() => navigation.navigate('customerOrders', {
              companyId: companyId,
        phoneNumber:item.phoneNumber,
        customerName:item.customerName,
        outstandingAmount:item.outstandingAmount,
        settledAmount:item.settledAmount,
       totalBillAmount:item.totalBillAmount,
       totalUnPaidOrders:item.totalUnPaidOrders
}
    )}>
      <View style={styles.customerInfo}>
        <View style={styles.customerHeader}>
          <View style={styles.customerIcon}>
            <Text style={styles.customerIconText}>
              {item.customerName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.customerDetails}>
            <Text style={styles.customerName}>{item.customerName}</Text>
            <View style={styles.contactRow}>
              {/* <Text style={styles.contactIcon}>📞</Text> */}
                <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/proicons_call.svg'
            }
            height={18}
            width={18}
            style={styles.contactIcon}
          />
              <Text style={styles.customerContact}>Customer Info</Text>
            </View>
          </View>
          <View style={styles.amountContainer}>
            <Text style={styles.outstandingAmount}>
              {formatCurrency(item.outstandingAmount)}
            </Text>
            <Text style={styles.ordersCount}>
              {item.totalUnPaidOrders} Orders
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Filter customers by name or phone number
  const filteredCustomers = settleData.filter(customer =>
    customer.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.phoneNumber.includes(searchQuery.replace(/\s/g, ''))
  );

  const getdatawithFilter = async () => {
    setRefreshing(true);
    
    try {
      const body = {
        companyId: companyId,
        branchId: branchId
      };

      console.log('Fetching fresh data with body:', JSON.stringify(body));
      const response = await PostDataRequest(
        "orders/findCustomersOrderHistoryForDirectSales",
        body,
        'default'
      );

      if (response?.status === 200 || response?.status === 201) {
        console.log('Settle Data refresh successful, items:', response.data);
        setSettleData(response.data || []);
      } else {
        console.log('Data refresh received unexpected status:', response?.status);
        setSettleData([]);
      }
    } catch (error) {
      console.error('Error in refreshDataWithoutFilters:', error);
      setSettleData([]);
         handleApiError(error, 'Error in refreshDataWithoutFilters');

    } finally {
      setRefreshing(false);
    }
    return true;
  };

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
     
          <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/search%20with%20background.svg'
            }
            height={70}
            width={70}
           style={styles.searchIconContainer}
          />
      <Text style={styles.emptyStateTitle}>Find Customer Orders</Text>
      <Text style={styles.emptyStateSubtitle}>
        Enter a customer name or phone number to view their order history and manage payments
      </Text>
      
      <View style={styles.actionButtonsContainer}>
        <View style={styles.actionButton}>
              <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/view%20orders.svg'
            }
            height={64}
            width={64}
            style={styles.actionButtonIcon}
          />

          {/* </View> */}
          <Text style={styles.actionButtonText}>View Orders</Text>
        </View>
        
        <View style={styles.actionButton}>
             <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/collect%20payment.svg'
            }
           height={64}
            width={64}
            style={styles.actionButtonIcon}
          />
          <Text style={styles.actionButtonText}>Collect Payment</Text>
        </View>
        
        <View style={styles.actionButton}>
             <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/customer%20info.svg'
            }
            height={64}
            width={64}
            style={styles.actionButtonIcon}
          />
          <Text style={styles.actionButtonText}>Customer Info</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header with Search */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
            <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/search.svg'
            }
            height={18}
            width={18}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or phone number"
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Show search results or filtered customers */}
      {searchQuery.length > 0 && filteredCustomers.length > 0 ? (
        <View style={styles.listWrapper}>
          <FlatList
            data={filteredCustomers}
            renderItem={renderCustomerItem}
            keyExtractor={item => item.phoneNumber}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#298573']}
                tintColor={'#298573'}
                progressViewOffset={10}
              />
            }
          />
        </View>
      ) : searchQuery.length > 0 && filteredCustomers.length === 0 ? (
        // No results found for search
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#298573']}
              tintColor={'#298573'}
            />
          }
        >
          <View style={styles.noResultsContainer}>
            <Text style={styles.noResultsText}>No customers found</Text>
            <Text style={styles.noResultsSubtext}>
              Try searching with a different name or phone number
            </Text>
          </View>
          
        </ScrollView>
      ) : (
        // Default empty state
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#298573']}
              tintColor={'#298573'}
            />
          }
        >
          {renderEmptyState()}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
    color: '#666',
  },
  searchInput: {
    flex: 1,
    color: '#000',
    fontSize: 16,
    paddingVertical: 0,
  },
  listWrapper: {
    flex: 1,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 20,
  },
  customerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 3.84,
    elevation: 3,
  },
  customerInfo: {
    flex: 1,
  },
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  customerIconText: {
    color: '#16A34A',
    fontSize: 20,
    fontWeight: '600',
  },
  customerDetails: {
    flex: 1,
  },
  customerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  customerContact: {
    fontSize: 14,
    color: '#666',
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  outstandingAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#DC3545',
    marginBottom: 4,
  },
  ordersCount: {
    fontSize: 14,
    color: '#666',
  },
  scrollContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 60,
  },
  searchIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E8F5E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  searchIconLarge: {
    fontSize: 48,
    color: '#298573',
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
    textAlign: 'center',
    marginBottom: 12,
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 20,
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
  },
  actionButtonIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionButtonIconText: {
    fontSize: 28,
  },
  actionButtonText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  noResultsText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  noResultsSubtext: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default SettlePage;