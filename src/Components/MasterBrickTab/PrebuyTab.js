import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { PostDataRequest } from '../../Utils/APIKit';
import {SvgUri} from 'react-native-svg';
import { Dropdown } from 'react-native-element-dropdown';
import PrebuyMetrix from '../MasterTabs/PrebuyMetrix';
import { handleApiError } from '../../ErrorScreens/HandleErrors';

const PrebuyTab = ({ branchId, companyId }) => {
  const [loading, setLoading] = useState(true);
  const [prebuyData, setPrebuyData] = useState(null);
  const [aggregateData, setAggregateData] = useState([]);
  const [orderTrackData, setOrderTrackData] = useState([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [showAggregateShare, setShowAggregateShare] = useState(false);
  const [showOrderHistory, setShowOrderHistory] = useState(false);
  const [currentOrderPage, setCurrentOrderPage] = useState(1);
  const [hasMoreOrders, setHasMoreOrders] = useState(true);
  const [loadingMoreOrders, setLoadingMoreOrders] = useState(false);
  const [latestTopup, setLatestTopup] = useState(null);

  const prebuyDropdown = [{label:"Prebuy Settings", value:"Prebuy Settings"},
    {label:"Prebuy Metrics",value:"Prebuy Metrics"}];
      const [Prebuyvalue, setPrebuyValue] = useState(null);
  // setPrebuyData(["Prebuy Settings","Prebuy Metrics"])

  useEffect(() => {
    PrebuyDetails();
    OrderTrackDetails();
    LatestTopupDetails();
    AggregatesharedDetails();
  }, []);

  const PrebuyDetails = () => {
    const body = {
      companyId: companyId,
      branchId: branchId,
    };

    console.log("body request ::", body);
    PostDataRequest("prebuyTopup/fetchDetailsForDisplayInMasterPrebuySettings", body, 'onboard')
      .then((res) => {
        if (res?.status === 200 || res?.status === 201) {
          console.log("PrebuyDetails", res);
          setPrebuyData(res.data);
        }
      })
      .catch((err) => {
        console.error('Error fetching prebuy details:', err);
         handleApiError(err, 'Error fetching aggregate types');
      })
      .finally(() => setLoading(false));
  };

   const LatestTopupDetails = () => {
    const body = {
      companyId: companyId,
      branchId: branchId,
    };

    console.log("body request ::", body);
    PostDataRequest("prebuyTopup/fetchLatestThreeTopups", body, 'onboard')
      .then((res) => {
        if (res?.status === 200 || res?.status === 201) {
          console.log("LatestTopupDetails", res);
            // Store the latest topup (first item in array)
        if (res.data && res.data.length > 0) {
          setLatestTopup(res.data[0]);
        }
        }
      })
      .catch((err) => {
        console.error('Error fetching prebuy details:', err);
         handleApiError(err, 'Error fetching aggregate types');
      })
      .finally(() => setLoading(false));
  };
 
   
  const OrderTrackDetails = (page = 1, append = false) => {
    if (append) {
      setLoadingMoreOrders(true);
    }
    
    const body = {
      companyId: companyId,
      branchId: branchId,
      currentPage: page,
      limit: 5
    };

    console.log("body request ::", body);
    PostDataRequest("prebuyTrack/fetchOrderTrackDetails", body, 'onboard')
      .then((res) => {
        if (res?.status === 200 || res?.status === 201) {
          console.log("OrderTrackDetails", res);
          const newOrders = res.data?.Items || [];
          
          if (append) {
            setOrderTrackData(prev => [...prev, ...newOrders]);
          } else {
            setOrderTrackData(newOrders);
          }
          
          setTotalOrders(res.data?.totalItems || 0);
          setCurrentOrderPage(page);
          
          // Check if there are more pages
          const totalPages = res.data?.totalPages || 1;
          setHasMoreOrders(page < totalPages);
        }
      })
      .catch((err) => {
        console.error('Error fetching prebuy details:', err);
         handleApiError(err, 'Error fetching aggregate types');
      })
      .finally(() => {
        setLoading(false);
        setLoadingMoreOrders(false);
      });
  };

  const loadMoreOrders = () => {
    if (!loadingMoreOrders && hasMoreOrders) {
      OrderTrackDetails(currentOrderPage + 1, true);
    }
  };

  const AggregatesharedDetails = () => {
    const body = {
      companyId: companyId,
      branchId: branchId,
      
    };

    console.log("body request ::", body);
    PostDataRequest("productCatalogue/fetchProductCatalogueDataForPrebuy", body, 'default')
      .then((res) => {
        if (res?.status === 200 || res?.status === 201) {
          console.log("AggregatesharedDetails", res);
          setAggregateData(res.data || []);
        }
      })
      .catch((err) => {
        console.error('Error fetching aggregate details:', err);
         handleApiError(err, 'Error fetching aggregate types');
      })
      .finally(() => setLoading(false));
  };

  const formatCurrency = (amount) => {
    return `₹ ${amount?.toFixed(2) || '0.00'}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const day = date.getDate();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const getDaysAgo = (dateString) => {
    if (!dateString) return 0;
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = Math.abs(today - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
       <View style={styles.dropdowncontainer}>
      <Dropdown
        style={styles.dropdown}
        data={prebuyDropdown}
        labelField="label"
        valueField="value"
        placeholder="Select Option"
        placeholderStyle={{ color: '#999' }}
        selectedTextStyle={{ color: '#000' }}
        value={Prebuyvalue}
        onChange={item => {
          setPrebuyValue(item.value);
          console.log("Selected:", item.value);
        }}
      />
    </View>
     {Prebuyvalue === "Prebuy Settings"?(
        <View>
      {/* Total Prebuy Amount */}
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.textContainer}>
            <Text style={styles.label}>Total Prebuy Amount</Text>
            <Text style={styles.amount}>{formatCurrency(prebuyData?.totalTopup)}</Text>
          </View>
          <View style={styles.iconContainer}>
            <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/calendar.svg'}
              height={24}
              width={24}
            />
          </View>
        </View>
      </View>

      {/* Account Created */}
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.iconContainerSmall}>
            <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/calendar-grey.svg'}
              height={24}
              width={24}
            />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.label}>Account Created</Text>
            <Text style={styles.dateText}>
              {formatDate(prebuyData?.latestTopupDate)} • {getDaysAgo(prebuyData?.latestTopupDate)} days ago
            </Text>
          </View>
        </View>
      </View>

      {/* Last Top-up */}
      <View style={[styles.card, styles.greenCard]}>
        <View style={styles.cardContent}>
          <View style={styles.iconContainerSmall}>
            <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/box.svg'}
              height={24}
              width={24}
            />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.greenLabel}>Last Top-up</Text>
            <Text style={styles.dateText}>{formatDate(latestTopup?.createdAt)}</Text>
          </View>
          <Text style={styles.greenAmount}>{formatCurrency(latestTopup?.topupAmount)}</Text>
        </View>
      </View>

      {/* Order Value */}
      <View style={styles.card}>
        <TouchableOpacity 
          onPress={() => setShowOrderHistory(!showOrderHistory)}
          style={styles.orderHeader}
        >
          <View style={styles.cardContent}>
            <View style={styles.iconContainerSmall}>
              <SvgUri
                uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/indian-rupee.svg'}
                height={24}
                width={24}
              />
            </View>
            <View style={styles.textContainer}>
              <Text style={styles.orangeLabel}>Order Value</Text>
              <Text style={styles.amount}>{formatCurrency(prebuyData?.totalOrderValue)}</Text>
            </View>
            <View style={styles.orderBadge}>
              <Text style={styles.orderBadgeText}>{totalOrders} orders</Text>
            </View>
            <SvgUri
           uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/chevron-down.svg'}
              height={24}
              width={24}
             style={{marginLeft:10}}
            />
          </View>
        </TouchableOpacity>

        {/* Order History Dropdown */}
        {showOrderHistory && (
          <View style={styles.orderDropdownContent}>
            <Text style={styles.orderHistoryTitle}>Order History</Text>
            {orderTrackData.length > 0 ? (
              <>
                {orderTrackData.map((order, index) => (
                  <View 
                    key={order.id || index} 
                    style={[
                      styles.orderDropdownItem,
                      index === orderTrackData.length - 1 && !hasMoreOrders && styles.dropdownItemLast
                    ]}
                  >
                    <View style={styles.orderInfo}>
                      <Text style={styles.orderId}>#{order.orderId}</Text>
                      <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
                    </View>
                    <Text style={styles.orderValue}>{formatCurrency(order.orderValue)}</Text>
                  </View>
                ))}
                
                {/* Load More Button */}
                {hasMoreOrders && (
                  <TouchableOpacity 
                    style={styles.loadMoreButton}
                    onPress={loadMoreOrders}
                    disabled={loadingMoreOrders}
                  >
                    {loadingMoreOrders ? (
                      <View style={styles.loadingMore}>
                        <ActivityIndicator size="small" color="#F59E0B" />
                        <Text style={styles.loadingMoreText}>Loading...</Text>
                      </View>
                    ) : (
                      <Text style={styles.loadMoreText}>Load More Orders</Text>
                    )}
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <Text style={styles.noDataText}>No orders available</Text>
            )}
          </View>
        )}
      </View>

      {/* Available Balance */}
      <View style={[styles.card, styles.greenCard]}>
        <View style={styles.cardContent}>
          <View style={styles.textContainer}>
            <Text style={styles.greenLabel}>Available Balance</Text>
            <Text style={styles.greenAmountLarge}>{formatCurrency(prebuyData?.remainingBal)}</Text>
          </View>
          <View style={styles.iconContainer}>
            <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/wallet.svg'}
              height={24}
              width={24}
            />
          </View>
        </View>
      </View>

      {/* Aggregate Share */}
      <View style={styles.Sharedcard}>
        <View style={[showAggregateShare ? styles.yellowHeader : styles.yellowCard]}>
        <TouchableOpacity 
          onPress={() => setShowAggregateShare(!showAggregateShare)}
          style={styles.aggregateHeader}
        >
          <Text style={styles.orangeLabel}>Brick Share</Text>
          {showAggregateShare ?(
 <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/chevron-down.svg'}
              height={24}
              width={24}
               style={{ transform: [{ rotate: '180deg' }] }}
            />
          )
          :(
 <SvgUri
              uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/chevron-down.svg'}
              height={24}
              width={24}
             
            />
          )

          }
          
        </TouchableOpacity>
        </View>

        {/* Dropdown Content */}
        {showAggregateShare && (
          <View style={styles.dropdownContent}>
            {aggregateData.length > 0 ? (
              aggregateData.map((item, index) => (
                <View 
                  key={item.id || index} 
                  style={[
                    styles.dropdownItem,
                    index === aggregateData.length - 1 && styles.dropdownItemLast
                  ]}
                >
                  <Text style={styles.productName}>{item.productMasterName}</Text>
                  <Text style={styles.productPrice}>{formatCurrency(item.finalPricePerUnit)}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.noDataText}>No bricks data available</Text>
            )}
          </View>
        )}
      </View>
       </View>
      ):
      Prebuyvalue === "Prebuy Metrics"?(
      <PrebuyMetrix branchId={branchId} companyId={companyId} />
      )
      :
      ( <View style={styles.loadingContainer}>
    <Text style={{justifyContent:'center',alignItems:'center'}}>Please select Prebuy option</Text>
  </View>)}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  Sharedcard: {
   backgroundColor: '#FFFFFF',
  borderRadius: 12,
  // padding: 16,  // Remove this
  marginBottom: 32,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 2,
  elevation: 2,
  overflow: 'hidden',

  },
  greenCard: {
    backgroundColor: '#ECFDF5',
  },
  yellowHeader: {
  backgroundColor: '#FEF3C7',
  padding: 16,
  borderTopLeftRadius: 12,
  borderTopRightRadius: 12,
},
 yellowCard: {
  backgroundColor: '#FEF3C7',
  padding: 16,
  borderRadius: 12,
},
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EBF5FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 24,
  },
  iconContainerSmall: {
    marginRight: 12,
  },
  iconTextSmall: {
    fontSize: 20,
  },
  label: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  greenLabel: {
    fontSize: 14,
    color: '#10B981',
    marginBottom: 4,
    fontWeight: '500',
  },
  orangeLabel: {
    fontSize: 14,
    color: '#F59E0B',
    fontWeight: '500',
  },
  amount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  greenAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#10B981',
  },
  greenAmountLarge: {
    fontSize: 24,
    fontWeight: '700',
    color: '#10B981',
  },
  dateText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  orderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  orderBadgeText: {
    fontSize: 12,
    color: '#6B7280',
    marginRight: 4,
  },
  chevronIcon: {
    fontSize: 16,
    color: '#F59E0B',
  },
  chevronIconSmall: {
    fontSize: 10,
    color: '#6B7280',
  },
  orderHeader: {
    width: '100%',
  },
  orderDropdownContent: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  orderHistoryTitle: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 12,
  },
  orderDropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  orderValue: {
    fontSize: 14,
    color: '#EF4444',
    fontWeight: '600',
  },
  aggregateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
 dropdownContent: {
  backgroundColor: '#FFFFFF',
  padding: 16,
  borderBottomLeftRadius: 12,
  borderBottomRightRadius: 12,
},
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dropdownItemLast: {
    borderBottomWidth: 0,
  },
  productName: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  productPrice: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
  },
  noDataText: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    paddingVertical: 12,
  },
  loadMoreButton: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMoreText: {
    fontSize: 14,
    color: '#F59E0B',
    fontWeight: '600',
  },
  loadingMore: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingMoreText: {
    marginLeft: 8,
    fontSize: 12,
    color: '#F59E0B',
  },


    dropdowncontainer: {
    paddingVertical: 10,
  },
  dropdown: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor:'#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  
});

export default PrebuyTab;