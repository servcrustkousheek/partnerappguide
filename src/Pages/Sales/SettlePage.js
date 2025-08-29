// import React,{useCallback, useEffect,useState} from "react";
// import { View,Text,TextInput, StyleSheet, Image, TouchableOpacity, FlatList, RefreshControl, ScrollView } from "react-native";
// import { PostDataRequest } from "../../Utils/APIKit";
// import { SvgUri } from 'react-native-svg';
// import { useSelector, useDispatch } from 'react-redux';
// import { GetBranchesList } from '../../Redux/slices/DashboardSlice';

// const SettlePage = ( { route }) =>{
//      const [showFilter, setShowFilter] = useState(false);
//       const [refreshing, setRefreshing] = useState(false);
//      const[settleData, setSettleData] = useState([]);
//        const [searchQuery, setSearchQuery] = useState('');
//   const { companyId, branchId } = route.params;

//   useEffect(()=>{
//     getdatawithFilter();
//   },[]);

//   // Handle pull-to-refresh
//   const onRefresh = useCallback(() => {
//     console.log('Pull-to-refresh triggered');
//      getdatawithFilter();
//   }, []);

//     const renderSaleItem = ({ item }) => (
//       <TouchableOpacity style={styles.saleCard}>
//         <View>
//           <SvgUri
//             uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/whitetruck.svg'}
//             height={52}
//             width={52}
//           />
//         </View>
//         <View style={styles.saleInfo}>
//           <Text style={styles.saleId}>{item.id}</Text>
//           <Text style={styles.saleDate}>{item.createdAt}</Text>
//         </View>
//         <TouchableOpacity
//           style={styles.arrowContainer}
//           onPress={() => handleOrderPress(item)}
//         >
//           <SvgUri
//             uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/fowardoutline.svg'}
//             height={28}
//             width={28}
//           />
//         </TouchableOpacity>
//       </TouchableOpacity>
//     );
  

//    const filteredSales = settleData.filter(settle =>
//     settle.customerName.toLowerCase().includes(searchQuery.toLowerCase())
//   );
// const getdatawithFilter = async () => {

//     //orders/findCustomersOrderHistoryForDirectSales

//     setRefreshing(true);

    
//         try {
//           const body = {
//             companyId:companyId,
//             branchId: branchId
//           };
    
//           console.log('Fetching fresh data with body:', JSON.stringify(body));
//           const response = await PostDataRequest(
//             "orders/findCustomersOrderHistoryForDirectSales",
//             body,
//             'default'
//           );
    
//           if (response?.status === 200 || response?.status === 201) {
//             console.log('Settle Data refresh successful, items:', response.data);
//             setSettleData(response.data);
//           } else {
//             console.log('Data refresh received unexpected status:', response?.status);
//           }
//         } catch (error) {
//           console.error('Error in refreshDataWithoutFilters:', error);
//           handleApiError(error, 'Error refreshing sales data');
//         } finally {
//           setRefreshing(false);
//         }
//             return true; // Return to indicate completion

// }

//     return(
//         <View>
// <Text>hello</Text>
//    <Text>Company ID: {companyId}</Text>
//       <Text>Branch ID: {branchId}</Text>
//   <View style={styles.header}>
//        <View style={styles.searchContainer}>
//                     <Image
//                       source={{ uri: 'search' }}
//                       style={styles.searchIcon}
//                       resizeMode="contain"
//                     />
//                     <TextInput
//                       style={styles.searchInput}
//                       placeholder="Search"
//                       placeholderTextColor="#666"
//                       value={searchQuery}
//                       onChangeText={setSearchQuery}
//                     />
//                   </View>
// </View>
//          {settleData.length > 0 ? (
//                 <View style={{ paddingBottom: 80, flex: 1 }}>
//                   <FlatList
//                     data={filteredSales}
//                     renderItem={renderSaleItem}
//                     keyExtractor={item => item.phoneNumber}
//                     contentContainerStyle={styles.listContainer}
//                     showsVerticalScrollIndicator={false}
//                     refreshControl={
//                       <RefreshControl
//                         refreshing={refreshing}
//                         onRefresh={onRefresh}
//                         colors={['#298573']}
//                         tintColor={'#298573'}
//                         progressViewOffset={10}
//                       />
//                     }
//                     onEndReachedThreshold={0.5}
//                   />
//                 </View>
//               ) : (
//                 <View style={styles.noDataContainer}>
//                   <ScrollView
//                     contentContainerStyle={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
//                     refreshControl={
//                       <RefreshControl
//                         refreshing={refreshing}
//                         onRefresh={onRefresh}
//                         colors={['#298573']}
//                         tintColor={'#298573'}
//                       />
//                     }
//                   >
//                     <SvgUri
//                       uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/nodata.svg'}
//                       style={styles.noDataImage}
//                     />
//                   </ScrollView>
//                 </View>
//               )}
      
                 
               
//                 </View>
//     )
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   linear: {
//     flex: 1,
//   },
//   header1: {
//     flexDirection: 'row',
//     justifyContent:'space-between',
//     alignItems: 'center',
//     paddingHorizontal: 16,
//     paddingVertical: 5,
//    gap: 8,
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 16,
//     paddingVertical: 5,
//     gap: 8,
//   },
//   searchContainer: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#FFFFFF',
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     height: 40,
//   },
//   searchIcon: {
//     width: 20,
//     height: 20,
//     tintColor: '#666',
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
//     color: '#000',
//     fontSize: 16,
//   },
//   filterButton: {
//     backgroundColor: '#298573',
//     padding: 8,
//     borderRadius: 8,
//     height: 40,
//     width: 40,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   filterIcon: {
//     width: 24,
//     height: 24,
//     tintColor: '#FFFFFF',
//   },
//   addButton: {
//     backgroundColor: '#298573',
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//     height: 40,
//     justifyContent: 'center',
//   },
//   addButtonText: {
//     color: '#FFFFFF',
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   listContainer: {
//     padding: 16,
//   },
//   saleCard: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#FFFFFF',
//     borderRadius: 12,
//     padding: 12,
//     marginBottom: 12,
//   },
//   iconContainer: {
//     backgroundColor: '#64C882',
//     padding: 12,
//     borderRadius: 32,
//     width: 50,
//     height: 50,
//   },
//   truckIcon: {
//     width: 24,
//     height: 24,
//     tintColor: '#FFFFFF',
//   },
//   saleInfo: {
//     flex: 1,
//     marginLeft: 12,
//   },
//   saleId: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#000',
//     marginBottom: 4,
//   },
//   saleDate: {
//     fontSize: 14,
//     color: '#666',
//   },
//   arrowContainer: {
//     padding: 8,
//   },
//   arrowIcon: {
//     width: 24,
//     height: 24,
//     tintColor: 'black',
//     transform: [{ rotate: "-180deg" }]
//   },
//   loader: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },


//   // Modal Styles
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'flex-end',
//   },
//   modalContent: {
//     backgroundColor: '#FFFFFF',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     maxHeight: '80%',
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E5E5E5',
//   },
//   modalTitle: {
//     fontSize: 24,
//     fontWeight: '700',
//     color: '#000',
//   },
//   closeIcon: {
//     width: 28,
//     height: 28,
//     tintColor: 'black',
//   },
//   modalBody: {
//     padding: 16,
//   },
//   detailRow: {
//     flexDirection: 'row',
//     paddingVertical: 8,

//   },
//   detailLabel: {
//     width: 140,
//     fontSize: 18,
 
//     color: '#333',
//     fontWeight: '400',
//   },
//   detailColon: {
//     width: 15,
//     fontSize: 18,
//     color: '#666',
//   },
//   detailValue: {
//     flex: 1,
//     fontSize: 18,
//     color: '#333',
//     fontWeight: '500',
//   },
//     CPButton: {
//     backgroundColor: '#298573',
//     marginHorizontal: 16,
//     padding: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//    CPButtonText: {
//     color: '#FFFFFF',
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   dcButton: {
//     backgroundColor: '#D1D5DB',
//     margin: 16,
//     padding: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//   dcButtonText: {
//     color: '#6B7280',
//     fontSize: 16,
//     fontWeight: '600',
//   },



//   dropdownContainer: {
//     padding: 16,
//   },
//   dropdown: {
//     height: 50,
//     backgroundColor: 'white',
//     borderRadius: 8,
//     padding: 12,
//     borderWidth: 1.5,
//     borderColor: "gray"
//   },
//   messageText: {
//     textAlign: 'center',
//     marginTop: 20,
//     fontSize: 16,
//     color: '#666',
//   },
//   filterContainer: {
//     padding: 20,
//   },
//   filterTitle: {
//     fontSize: 20,
//     fontWeight: '600',
//     marginBottom: 20,
//     color: '#000',
//   },
//   filterSection: {
//     marginBottom: 20,
//   },
//   filterLabel: {
//     fontSize: 14,
//     color: '#666',
//     marginBottom: 8,
//   },
//   dateInput: {
//     backgroundColor: '#F5F6FA',
//     borderRadius: 8,
//     padding: 15,
//     borderWidth: 1,
//     borderColor: '#E5E5E5',
//   },
//   filterDropdown: {
//     backgroundColor: '#F5F6FA',
//     borderRadius: 8,
//     padding: 15,
//     borderWidth: 1,
//     borderColor: '#E5E5E5',
//   },
//   submitButton: {
//     backgroundColor: '#298573',
//     borderRadius: 8,
//     padding: 15,
//     alignItems: 'center',
//     marginBottom: 10,
//   },
//   submitButtonText: {
//     color: '#FFFFFF',
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   clearButton: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 8,
//     padding: 15,
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#298573',
//   },
//   clearButtonText: {
//     color: '#298573',
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   noDataContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 20,
//   },
//   noDataImage: {
//     width: 120,
//     height: 120,
//     marginBottom: 16,
//   },

//   overlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//   },
//   alertContainer: {
//     backgroundColor: 'white',
//     borderRadius: 16,
//     padding: 24,
//     width: '100%',
//     maxWidth: 340,
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: {
//       width: 0,
//       height: 4,
//     },
//     shadowOpacity: 0.25,
//     shadowRadius: 12,
//     elevation: 8,
//   },
//   iconContainer: {
//     marginBottom: 16,
//   },
//   warningIcon: {
//     width: 28,
//     height: 28,
//     borderRadius: 14,
//     backgroundColor: '#FFC107',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   exclamationMark: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: 'white',
//   },
//   title: {
//     fontSize: 20,
//     fontWeight: '600',
//     color: '#1a1a1a',
//     marginBottom: 16,
//     textAlign: 'center',
//   },
//   message: {
//     fontSize: 16,
//     color: '#666666',
//     textAlign: 'center',
//     lineHeight: 22,
//     marginBottom: 16,
//   },
//   warningText: {
//     fontSize: 14,
//     color: '#DC3545',
//     textAlign: 'center',
//     marginBottom: 24,
//     fontWeight: '500',
//   },
//   buttonContainer: {
//     width: '100%',
//     gap: 12,
//   },
//   confirmButton: {
//     backgroundColor: '#10B981',
//     borderRadius: 12,
//     paddingVertical: 16,
//     paddingHorizontal: 24,
//     alignItems: 'center',
//   },
//   confirmButtonText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   cancelButton: {
//     backgroundColor: '#E5E7EB',
//     borderRadius: 12,
//     paddingVertical: 16,
//     paddingHorizontal: 24,
//     alignItems: 'center',
//   },
//   cancelButtonText: {
//     color: '#6B7280',
//     fontSize: 16,
//     fontWeight: '500',
//   },

// });
// export default SettlePage;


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

const SettlePage = ({ route }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [settleData, setSettleData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const { companyId, branchId } = route.params;

  useEffect(() => {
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
  }

  const renderCustomerItem = ({ item }) => (
    <TouchableOpacity style={styles.customerCard} onPress={customerOrders}>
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
              <Text style={styles.contactIcon}>📞</Text>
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
    } finally {
      setRefreshing(false);
    }
    return true;
  };

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <View style={styles.searchIconContainer}>
        <Text style={styles.searchIconLarge}>🔍</Text>
      </View>
      <Text style={styles.emptyStateTitle}>Find Customer Orders</Text>
      <Text style={styles.emptyStateSubtitle}>
        Enter a customer name or phone number to view their order history and manage payments
      </Text>
      
      <View style={styles.actionButtonsContainer}>
        <TouchableOpacity style={styles.actionButton}>
          <View style={[styles.actionButtonIcon, { backgroundColor: '#E3F2FD' }]}>
            <Text style={styles.actionButtonIconText}>📋</Text>
          </View>
          <Text style={styles.actionButtonText}>View Orders</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <View style={[styles.actionButtonIcon, { backgroundColor: '#E8F5E8' }]}>
            <Text style={styles.actionButtonIconText}>💳</Text>
          </View>
          <Text style={styles.actionButtonText}>Collect Payment</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <View style={[styles.actionButtonIcon, { backgroundColor: '#F3E5F5' }]}>
            <Text style={styles.actionButtonIconText}>👤</Text>
          </View>
          <Text style={styles.actionButtonText}>Customer Info</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header with Search */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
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
    backgroundColor: '#298573',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  customerIconText: {
    color: '#FFFFFF',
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