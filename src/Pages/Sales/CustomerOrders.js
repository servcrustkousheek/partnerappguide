import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator
} from 'react-native';
import { PostDataRequest } from '../../Utils/APIKit';
import { useNavigation } from '@react-navigation/native';
import { handleApiError } from '../../ErrorScreens/HandleErrors';
import { SvgUri } from 'react-native-svg';

const CustomerOrders = ({ route}) => {
  const { companyId, phoneNumber, customerName, outstandingAmount, totalUnPaidOrders } = route.params;
  const navigation = useNavigation();
  // State management
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentMode, setPaymentMode] = useState('auto'); // 'auto' or 'manual'
  const [amountReceived, setAmountReceived] = useState('');
  // Changed to track selection order with timestamp
  const [selectedOrders, setSelectedOrders] = useState([]);

  useEffect(() => {
    getcustomerdata();
  }, []);

  const getcustomerdata = async () => {
    setLoading(true);
    try {
      const body = {
        companyId: companyId,
        customerPhone: phoneNumber
      };

      console.log('Fetching customer data with body:', JSON.stringify(body));
      const response = await PostDataRequest(
        "orders/getCustomerOrderHistoryForDirectSalesSettlement",
        body,
        'default'
      );

      if (response?.status === 200 || response?.status === 201) {
        console.log('Customer Data successful, items:', response.data);
        setOrders(response.data);
      } else {
        console.log('Customer Data received unexpected status:', response?.status);
      }
    } catch (error) {
      console.error('Error in getcustomerdata:', error);
       handleApiError(error, 'Error in getcustomerdata');
    } finally {
      setLoading(false);
    }
  };

  // Sort orders based on mode
  const getSortedOrders = () => {
    if (!orders.length) return [];
    
    return [...orders].sort((a, b) => {
      const dateA = new Date(a.createdOn);
      const dateB = new Date(b.createdOn);
      
      if (paymentMode === 'auto') {
        // Descending order for auto (newest first)
        return dateB - dateA;
      } else {
        // Ascending order for manual (oldest first)
        return dateA - dateB;
      }
    });
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Get border color based on payment mode
  const getBorderColor = (paymentMode) => {
    switch (paymentMode) {
      case 'PAYONDELIVERY':
        return '#FF9500'; // Orange
      case 'CREDIT':
        return '#FF3B30'; // Red
      default:
        return '#007AFF'; // Blue
    }
  };

  // Calculate settlement for orders
  const calculateSettlement = () => {
    const totalAmount = parseFloat(amountReceived) || 0;
    let remainingAmount = totalAmount;
    const settlements = [];

    if (paymentMode === 'manual') {
      // For manual mode, settle based on selection order
      const selectedOrdersData = selectedOrders
        .sort((a, b) => a.selectionOrder - b.selectionOrder)
        .map(selected => orders.find(order => order.orderId === selected.orderId))
        .filter(Boolean);

      selectedOrdersData.forEach(order => {
        const amountPending = order.amountPending;
        let settledAmount = 0;
        let balanceDue = amountPending;

        if (remainingAmount > 0) {
          if (remainingAmount >= amountPending) {
            settledAmount = amountPending;
            balanceDue = 0;
            remainingAmount -= amountPending;
          } else {
            settledAmount = remainingAmount;
            balanceDue = amountPending - remainingAmount;
            remainingAmount = 0;
          }
        }

        settlements.push({
          ...order,
          settledAmount,
          balanceDue
        });
      });
    } else {
      // For auto mode, settle based on date order
      const ordersToCalculate = getSortedOrders();
      
      ordersToCalculate.forEach(order => {
        const amountPending = order.amountPending;
        let settledAmount = 0;
        let balanceDue = amountPending;

        if (remainingAmount > 0) {
          if (remainingAmount >= amountPending) {
            settledAmount = amountPending;
            balanceDue = 0;
            remainingAmount -= amountPending;
          } else {
            settledAmount = remainingAmount;
            balanceDue = amountPending - remainingAmount;
            remainingAmount = 0;
          }
        }

        settlements.push({
          ...order,
          settledAmount,
          balanceDue
        });
      });
    }

    return settlements;
  };

  // Check if order can be selected based on amount and selection order
  const canSelectOrder = (order) => {
    const totalAmount = parseFloat(amountReceived) || 0;
    if (totalAmount <= 0) return false;

    // If order is already selected, it can be deselected
    if (selectedOrders.some(selected => selected.orderId === order.orderId)) {
      return true;
    }

    // Calculate how much amount is already allocated to previously selected orders
    let usedAmount = 0;
    const sortedSelectedOrders = selectedOrders
      .sort((a, b) => a.selectionOrder - b.selectionOrder);
    
    for (const selected of sortedSelectedOrders) {
      const selectedOrder = orders.find(o => o.orderId === selected.orderId);
      if (selectedOrder) {
        const remainingForThisOrder = totalAmount - usedAmount;
        if (remainingForThisOrder >= selectedOrder.amountPending) {
          usedAmount += selectedOrder.amountPending;
        } else {
          usedAmount += remainingForThisOrder;
          break; // This order uses up all remaining amount
        }
      }
    }

    // Check if there's enough remaining amount for this order
    return totalAmount > usedAmount;
  };

  // Handle order selection in manual mode
  const toggleOrderSelection = (orderId) => {
    setSelectedOrders(prev => {
      const existingIndex = prev.findIndex(selected => selected.orderId === orderId);
      
      if (existingIndex >= 0) {
        // Deselecting order - remove it and update selection order of remaining orders
        const newSelected = prev.filter(selected => selected.orderId !== orderId);
        // Reorder the remaining selections
        return newSelected.map((selected, index) => ({
          ...selected,
          selectionOrder: index + 1
        }));
      } else {
        // Selecting new order - add it with next selection order
        const maxOrder = prev.length > 0 ? Math.max(...prev.map(s => s.selectionOrder)) : 0;
        return [...prev, {
          orderId,
          selectionOrder: maxOrder + 1
        }];
      }
    });
  };

  // Show confirmation screen
  const showConfirmationScreen = (settlements) => {
    const customerData = {
      name: customerName,
      outstandingBalance: outstandingAmount,
      phoneNumber: phoneNumber,
      totalOrders: totalUnPaidOrders
    };

    console.log("Navigating to confirmation screen");
    console.log("Settlement details:", settlements);

        // Navigate to PaymentSettle screen with data
    navigation.navigate('paymentsettle', {
         customerData: customerData,
      settlements: settlements,
      totalAmountReceived: parseFloat(amountReceived),
      companyId: companyId,
      paymentMode: paymentMode
    });

    // // For now, show detailed settlement info in alert
    // const settlementSummary = settlements.map(s => 
    //   `${s.orderId}: Settled ₹${s.settledAmount}, Balance ₹${s.balanceDue}`
    // ).join('\n');
    
    // Alert.alert(
    //   'Payment Settlement Details',
    //   `Total Amount: ₹${amountReceived}\n\n${settlementSummary}`,
    //   [
    //     { text: 'Cancel', style: 'cancel' },
    //     { text: 'Proceed', onPress: processPaymentSettlement }
    //   ]
    // );
  };


  // Handle auto settlement API call
  const handleAutoSettlement = async () => {
    setLoading(true);
    try {
      const body = {
        companyId: companyId,
        customerPhone: phoneNumber,
        amountReceived: parseFloat(amountReceived).toString()
      };

      console.log('Auto Settlement API Body:', JSON.stringify(body));
      const response = await PostDataRequest(
        "orders/autoSettlementForDirectSales",
        body,
        'default'
      );

      console.log('Auto Settlement API Response:', response);

      if (response?.status === 200 || response?.status === 201) {
        // Navigate to PaymentSettle with auto settlement data
        const customerData = {
          name: customerName,
          outstandingBalance: outstandingAmount,
          phoneNumber: phoneNumber,
          totalOrders: totalUnPaidOrders
        };

        navigation.navigate('paymentsettle', {
          customerData: customerData,
          autoSettlementData: response.data, // API response data
          totalAmountReceived: parseFloat(amountReceived),
          companyId: companyId,
          paymentMode: 'auto',
          isAutoMode: true
        });
      } else {
        Alert.alert('Error', response?.message || 'Failed to get auto settlement preview');
      }
    } catch (error) {
      console.error('Error in auto settlement:', error);
      handleApiError(error, 'Error in auto settlement:');

    } finally {
      setLoading(false);
    }
  };


  // Handle payment settlement
  const handlePaymentSettle = () => {
    if (!amountReceived || parseFloat(amountReceived) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (paymentMode === 'manual' && selectedOrders.length === 0) {
      Alert.alert('Error', 'Please select at least one order');
      return;
    }

      if (paymentMode === 'auto') {
      // Call auto settlement API first
      handleAutoSettlement();
    } else {
      // Manual mode - calculate and show confirmation
      const settlements = calculateSettlement();
      showConfirmationScreen(settlements);
    }
  };

//   const processPaymentSettlement = () => {
//     // Implement your payment settlement API call here
//     console.log('Processing payment settlement:', {
//       amount: amountReceived,
//       mode: paymentMode,
//       selectedOrders: paymentMode === 'manual' ? selectedOrders : 'all'
//     });
    
//     Alert.alert('Success', 'Payment settled successfully');
//     // Reset form
//     setAmountReceived('');
//     setSelectedOrders([]);
//   };

  // Check if payment settle button should be enabled
  
  
  const isSettleButtonEnabled = () => {
    const hasAmount = amountReceived && parseFloat(amountReceived) > 0;
    const hasSelection = paymentMode === 'auto' || selectedOrders.length > 0;
  // ✅ Only apply outstanding vs received check for manual mode
  const isValidAmount =
    paymentMode === 'manual'
      ? outstandingAmount && parseFloat(outstandingAmount) >= parseFloat(amountReceived || 0)
      : true;
  return hasAmount && hasSelection && isValidAmount;
  };

  // Helper function to check if an order is selected
  const isOrderSelected = (orderId) => {
    return selectedOrders.some(selected => selected.orderId === orderId);
  };

  // Helper function to get selection order number for display
  const getSelectionOrder = (orderId) => {
    const selected = selectedOrders.find(s => s.orderId === orderId);
    return selected ? selected.selectionOrder : null;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading customer data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Customer Info */}
      <View style={styles.customerInfo}>
        <View style={styles.customerRow}>
          <View style={styles.customerDetail}>
            <Text style={styles.label}>Name</Text>
            <Text style={styles.value}>{customerName}</Text>
          </View>
          <View style={styles.customerDetail}>
            <Text style={styles.label}>Outstanding Balance</Text>
            <Text style={[styles.value, styles.balanceText]}>₹{outstandingAmount.toLocaleString()}</Text>
          </View>
        </View>
        
        <View style={styles.customerRow}>
          <View style={styles.customerDetail}>
            <Text style={styles.label}>Phone Number</Text>
            <Text style={styles.value}>{phoneNumber}</Text>
          </View>
          <View style={styles.customerDetail}>
            <Text style={styles.label}>Total Orders</Text>
            <Text style={styles.value}>{totalUnPaidOrders}</Text>
          </View>
        </View>
      </View>

      {/* Payment Mode Selection */}
      <View style={styles.paymentModeContainer}>
        <Text style={styles.sectionTitle}>Amount received</Text>
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[styles.modeButton, paymentMode === 'auto' && styles.activeModeButton]}
            onPress={() => {
              setPaymentMode('auto');
              setSelectedOrders([]);
            }}
          >
            <View style={styles.radioButton}>
              {paymentMode === 'auto' ?
             <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/radio button selected.svg'
            }
             height={18}
            width={18}
          />
          :
         <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/radio button deselected.svg'
            }
            height={18}
            width={18}
          />
              }
            </View>
            <Text style={[styles.modeText, paymentMode === 'auto' && styles.activeModeText]}>
              Auto
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeButton, paymentMode === 'manual' && styles.activeModeButton]}
            onPress={() => {
              setPaymentMode('manual');
              setSelectedOrders([]);
            }}
          >
            <View style={styles.radioButton}>
              {paymentMode === 'manual' ?   
              <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/radio button selected.svg'
            }
            height={18}
            width={18}
          />
          :
         <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/radio button deselected.svg'
            }
             height={18}
            width={18}
          />}
            </View>
            <Text style={[styles.modeText, paymentMode === 'manual' && styles.activeModeText]}>
              Manual
            </Text>
          </TouchableOpacity>
        </View>

        {/* Amount Input */}
        <TextInput
          style={styles.amountInput}
          placeholder="Enter collected amount"
          placeholderTextColor="#C0C0C0"
          value={amountReceived}
          onChangeText={setAmountReceived}
          keyboardType="numeric"
        />

        {/* Payment Settle Button */}
        <TouchableOpacity
          style={[
            styles.settleButton,
            isSettleButtonEnabled() && styles.settleButtonActive
          ]}
          onPress={handlePaymentSettle}
          disabled={!isSettleButtonEnabled()}
        >
          <Text style={[
            styles.settleButtonText,
            isSettleButtonEnabled() && styles.settleButtonTextActive
          ]}>
            Payment Settle
          </Text>
        </TouchableOpacity>
      </View>

      {/* Orders List */}
      <View style={styles.ordersContainer}>
        {getSortedOrders().map((order, index) => (
          <View key={order.orderId} style={[styles.orderCard, { borderLeftColor: getBorderColor(order.paymentMode) }]}>
            {/* Order Header */}
            <View style={styles.orderHeader}>
              {paymentMode === 'manual' && (
                <TouchableOpacity
                  style={styles.checkboxContainer}
                  onPress={() => canSelectOrder(order) && toggleOrderSelection(order.orderId)}
                  disabled={!canSelectOrder(order)}
                >
                  <View style={[
                    styles.checkbox,
                    isOrderSelected(order.orderId) && styles.checkboxChecked,
                    !canSelectOrder(order) && styles.checkboxDisabled
                  ]}>
                    {isOrderSelected(order.orderId) && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </View>
                  {/* Show selection order number */}
                  {/* {isOrderSelected(order.orderId) && (
                    <Text style={styles.selectionOrder}>
                      {getSelectionOrder(order.orderId)}
                    </Text>
                  )} */}
                </TouchableOpacity>
              )}
              
              <View style={styles.orderInfo}>
                <Text style={styles.orderId}>{order.orderId}</Text>
                <Text style={styles.orderDate}>{formatDate(order.createdOn)}</Text>
              </View>
              
              <View style={styles.orderBadge}>
                <Text style={styles.orderBadgeText}>
                  {order.paymentMode === 'PAYONDELIVERY' ? 'POD' : 'Credit'}
                </Text>
              </View>
            </View>

            {/* Order Details */}
            <View style={styles.orderDetails}>
              <View style={styles.orderDetailRow}>
                <Text style={styles.detailLabel}>Bill Amount</Text>
                <Text style={styles.detailValue}>₹{order.billAmount.toLocaleString()}</Text>
              </View>
              
              <View style={styles.orderDetailRow}>
                <Text style={styles.detailLabel}>Amt Pending</Text>
                <Text style={styles.detailValue}>₹{order.amountPending.toLocaleString()}</Text>
              </View>
              
              <View style={styles.orderDetailRow}>
                <Text style={styles.detailLabel}>Payment Status</Text>
                <Text style={[styles.detailValue, styles.statusText]}>
                  {order.paymentStatus === 'PENDING' ? 'Pending' : 
                   order.paymentStatus === 'PARTIALLYPAID' ? 'Partially Paid' : 
                   order.paymentStatus}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  customerInfo: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  customerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  customerDetail: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  value: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  balanceText: {
    color: '#FF3B30',
  },
  paymentModeContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  modeToggle: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  modeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
  },
  activeModeButton: {
    //backgroundColor: '#F0F8FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  radioButton: {
    width: 20,
    height: 20,
    //borderRadius: 10,
   // borderWidth: 2,
   // borderColor: '#DDD',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
   // borderRadius: 5,
   // backgroundColor: '#148B7E',
  },
  modeText: {
    fontSize: 16,
    color: '#666',
  },
  activeModeText: {
    color: '#148B7E',
    fontWeight: '500',
  },
  amountInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
    marginBottom: 16,
  },
  settleButton: {
    padding: 14,
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: '#E5E5E5',
  },
  settleButtonActive: {
    backgroundColor: '#34C759',
  },
  settleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
  },
  settleButtonTextActive: {
    color: '#FFFFFF',
  },
  ordersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderLeftWidth: 4,
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 0,
  },
  checkboxContainer: {
    marginRight: 12,
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#DDD',
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#34C759',
    borderColor: '#34C759',
  },
  checkboxDisabled: {
    backgroundColor: '#F5F5F5',
    borderColor: '#CCC',
    opacity: 0.5,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  selectionOrder: {
    fontSize: 10,
    color: '#007AFF',
    fontWeight: 'bold',
    marginTop: 2,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  orderDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  orderBadge: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  orderBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  orderDetails: {
    padding: 16,
    paddingTop: 8,
  },
  orderDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  statusText: {
    color: '#FF9500',
  },
});

export default CustomerOrders;