import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator
} from 'react-native';
import { PostDataRequest } from '../../Utils/APIKit';
import { handleApiError } from '../../ErrorScreens/HandleErrors';
import { SvgUri } from 'react-native-svg';

const PaymentSettle = ({ route }) => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  
  const { 
    customerData, 
    settlements, 
    autoSettlementData,
    totalAmountReceived,
    companyId,
    paymentMode,
    isAutoMode = false
  } = route.params;

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Calculate totals for auto mode
  const calculateAutoTotals = () => {
    if (!autoSettlementData || !autoSettlementData.length) {
      return {
        totalOutstanding: customerData.outstandingBalance,
        collectedAmount: totalAmountReceived,
        remainingOutstanding: customerData.outstandingBalance - totalAmountReceived
      };
    }

    const totalSettled = autoSettlementData.reduce((sum, order) => sum + (order.settlingAmount || 0), 0);
    const totalPending = autoSettlementData.reduce((sum, order) => sum + (order.amountPending || 0), 0);
    const remainingOutstanding = totalPending - totalSettled;

    return {
      totalOutstanding: totalPending,
      collectedAmount: totalSettled,
      remainingOutstanding: remainingOutstanding
    };
  };

  // Handle confirm payment for auto mode
  const handleAutoConfirmPayment = async () => {
    if (loading) return;
    
    setLoading(true);
    
    try {
      // For auto mode, use the autoSettlementData to make the final confirmation API call
      const ordersList = autoSettlementData.map(order => ({
        settlingAmount: order.settlingAmount,
        amountPending: order.amountPending,
        orderId: order.orderId,
        paymentMode: order.paymentMode,
        balanceDue: order.balanceDue,
        createdOn: order.createdOn
      }));

      const requestBody = {
        amountReceived: totalAmountReceived,
        customerPhoneNumber: customerData.phoneNumber,
        companyId: companyId,
        settlementType: 'AUTO',
        ordersList: ordersList
      };

      console.log('Auto Settlement Confirm API Request:', JSON.stringify(requestBody, null, 2));

      const response = await PostDataRequest(
        "orders/confirmPaymentForDirectSalesSettlement",
        requestBody,
        'default'
      );

      console.log('Auto Settlement Confirm API Response:', response);

      if (response?.status === 200 || response?.status === 201) {
        Alert.alert(
          'Success', 
          'Auto settlement completed successfully',
          [
            {
              text: 'OK',
              onPress: () => {
                 navigation.navigate('settlepage', {
  companyId: companyId,
  phoneNumber: customerData.phoneNumber,
  customerName: customerData.name,
  outstandingAmount: customerData.outstandingBalance,
  totalUnPaidOrders: customerData.totalOrders
});
              }
            }
          ]
        );
      } else {
        Alert.alert(
          'Error',
          response?.message || 'Failed to complete auto settlement. Please try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error in handleAutoConfirmPayment:', error);
        handleApiError(error, 'Error in handleAutoConfirmPayment');
      // Alert.alert(
      //   'Error',
      //   'Failed to complete auto settlement. Please check your connection and try again.',
      //   [{ text: 'OK' }]
      // );
    } finally {
      setLoading(false);
    }
  };

  // Handle confirm payment for manual mode
  const handleManualConfirmPayment = async () => {
    if (loading) return;
    
    setLoading(true);
    
    try {
      const ordersList = settlements.map(order => ({
        settlingAmount: order.settledAmount,
        amountPending: order.amountPending,
        orderId: order.orderId,
        paymentMode: order.paymentMode,
        balanceDue: order.balanceDue,
        createdOn: order.createdOn
      }));

      const requestBody = {
        amountReceived: totalAmountReceived,
        customerPhoneNumber: customerData.phoneNumber,
        companyId: companyId,
        settlementType: 'MANUAL',
        ordersList: ordersList
      };

      console.log('Manual Settlement API Request:', JSON.stringify(requestBody, null, 2));

      const response = await PostDataRequest(
        "orders/confirmPaymentForDirectSalesSettlement",
        requestBody,
        'default'
      );

      console.log('Manual Settlement API Response:', response);

      if (response?.status === 200 || response?.status === 201) {
        Alert.alert(
          'Success', 
          'Payment settled successfully',
          [
            {
              text: 'OK',
              onPress: () => {
               // navigation.goBack();
              navigation.navigate('settlepage', {
  companyId: companyId,
  phoneNumber: customerData.phoneNumber,
  customerName: customerData.name,
  outstandingAmount: customerData.outstandingBalance,
  totalUnPaidOrders: customerData.totalOrders
});
              }
            }
          ]
        );
      } else {
        Alert.alert(
          'Error',
          response?.errorMesssge || 'Failed to settle payment. Please try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error in handleManualConfirmPayment:', error);
         handleApiError(error, 'Error in handleManualConfirmPayment');
      // Alert.alert(
      //   'Error',
      //   'Failed to settle payment. Please check your connection and try again.',
      //   [{ text: 'OK' }]
      // );
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    if (loading) return;
    navigation.goBack();
  };

  // Handle switch to manual mode
  const handleSwitchToManual = () => {
    if (loading) return;
    Alert.alert(
      'Switch to Manual',
      'Do you want to go back and switch to manual settlement mode?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Switch',
          onPress: () => navigation.goBack()
        }
      ]
    );
  };

  // Render Auto Settlement Preview
  if (isAutoMode) {
    const totals = calculateAutoTotals();
    
    return (
      <ScrollView style={styles.container}>
        {/* Auto Settlement Header */}
        <View style={styles.header}>
           <SvgUri
                      uri={
                        'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/user icon with background.svg'
                      }
                      height={50}
                      width={50}
                    />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Auto Settlement Preview</Text>
            <Text style={styles.headerSubtitle}>Oldest orders auto-settled first.</Text>
          </View>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={[styles.summaryCard, styles.totalOutstandingCard]}>
            <Text style={styles.summaryLabel}>Total Outstanding</Text>
            <Text style={styles.summaryValue}>₹{totals.totalOutstanding.toLocaleString()}</Text>
          </View>
          
          <View style={[styles.summaryCard, styles.collectedAmountCard]}>
            <Text style={styles.summaryLabel}>Collected Amount</Text>
            <Text style={styles.summaryValue}>₹{totals.collectedAmount.toLocaleString()}</Text>
          </View>
          
          <View style={[styles.summaryCard, styles.remainingOutstandingCard]}>
            <Text style={styles.summaryLabel}>Remaining Outstanding</Text>
            <Text style={styles.summaryValue}>₹{totals.remainingOutstanding.toLocaleString()}</Text>
          </View>
        </View>

        {/* Orders to be Settled */}
        <View style={styles.ordersSection}>
          <Text style={styles.sectionTitle}>Orders to be Settled</Text>
          
          {autoSettlementData && autoSettlementData.map((order, index) => (
            <View key={order.orderId} style={styles.orderCard}>
              <View style={styles.orderRow}>
                <View style={styles.orderDetail}>
                  <Text style={styles.detailLabel}>Order Id</Text>
                  <Text style={styles.detailValue}>{order.orderId}</Text>
                </View>
                <View style={styles.orderDetail}>
                  <Text style={styles.detailLabel}>Created On</Text>
                  <Text style={styles.detailValue}>{formatDate(order.createdOn)}</Text>
                </View>
              </View>

              <View style={styles.orderRow}>
                <View style={styles.orderDetail}>
                  <Text style={styles.detailLabel}>Amt Pending</Text>
                  <Text style={styles.detailValue}>{order.amountPending.toLocaleString()}</Text>
                </View>
                <View style={styles.orderDetail}>
                  <Text style={styles.detailLabel}>Payment Mode</Text>
                  <Text style={styles.detailValue}>
                    {order.paymentMode === 'PAYONDELIVERY' ? 'POD' : order.paymentMode === 'CREDIT' ? 'Credit' : order.paymentMode}
                  </Text>
                </View>
              </View>

              <View style={styles.orderRow}>
                <View style={styles.orderDetail}>
                  <Text style={styles.detailLabel}>Settled</Text>
                  <Text style={[styles.detailValue, styles.settledAmount]}>
                    ₹{order.settlingAmount.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.orderDetail}>
                  <Text style={styles.detailLabel}>Balance Due</Text>
                  <Text style={[styles.detailValue, styles.balanceDueAmount]}>
                    ₹{order.balanceDue.toLocaleString()}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Auto Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.proceedButton, loading && styles.proceedButtonDisabled]}
            onPress={handleAutoConfirmPayment}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.proceedButtonText}>Proceed with Auto Settlement</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.switchButton, loading && styles.switchButtonDisabled]}
            onPress={handleSwitchToManual}
            disabled={loading}
          >
            <Text style={[styles.switchButtonText, loading && styles.switchButtonTextDisabled]}>
              Cancel & Switch to Manual
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Render Manual Settlement Confirmation (original UI)
  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Confirm Payment Collection</Text>
          <Text style={styles.headerSubtitle}>Check payment details before confirming.</Text>
        </View>
      </View>

      {/* Customer Info */}
      <View style={styles.customerInfo}>
        <View style={styles.customerRow}>
          <View style={styles.customerDetail}>
            <Text style={styles.label}>Name</Text>
            <Text style={styles.value}>{customerData.name}</Text>
          </View>
          <View style={styles.customerDetail}>
            <Text style={styles.label}>Outstanding Balance</Text>
            <Text style={[styles.value, styles.balanceText]}>
              ₹{customerData.outstandingBalance.toLocaleString()}
            </Text>
          </View>
        </View>
        
        <View style={styles.customerRow}>
          <View style={styles.customerDetail}>
            <Text style={styles.label}>Phone Number</Text>
            <Text style={styles.value}>{customerData.phoneNumber}</Text>
          </View>
          <View style={styles.customerDetail}>
            <Text style={styles.label}>Total Orders</Text>
            <Text style={styles.value}>{customerData.totalOrders}</Text>
          </View>
        </View>
      </View>

      {/* Orders to be Settled */}
      <View style={styles.ordersSection}>
        <Text style={styles.sectionTitle}>Orders to be Settled</Text>
        
        {settlements.map((order, index) => (
          <View key={order.orderId} style={styles.orderCard}>
            <View style={styles.orderRow}>
              <View style={styles.orderDetail}>
                <Text style={styles.detailLabel}>Order Id</Text>
                <Text style={styles.detailValue}>{order.orderId}</Text>
              </View>
              <View style={styles.orderDetail}>
                <Text style={styles.detailLabel}>Created On</Text>
                <Text style={styles.detailValue}>{formatDate(order.createdOn)}</Text>
              </View>
            </View>

            <View style={styles.orderRow}>
              <View style={styles.orderDetail}>
                <Text style={styles.detailLabel}>Amt Pending</Text>
                <Text style={styles.detailValue}>{order.amountPending.toLocaleString()}</Text>
              </View>
              <View style={styles.orderDetail}>
                <Text style={styles.detailLabel}>Payment Mode</Text>
                <Text style={styles.detailValue}>
                  {order.paymentMode === 'PAYONDELIVERY' ? 'POD' : 'Credit'}
                </Text>
              </View>
            </View>

            <View style={styles.orderRow}>
              <View style={styles.orderDetail}>
                <Text style={styles.detailLabel}>Settled</Text>
                <Text style={[styles.detailValue, styles.settledAmount]}>
                  ₹{order.settledAmount.toLocaleString()}
                </Text>
              </View>
              <View style={styles.orderDetail}>
                <Text style={styles.detailLabel}>Balance Due</Text>
                <Text style={[styles.detailValue, styles.balanceDueAmount]}>
                  ₹{order.balanceDue.toLocaleString()}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Manual Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.confirmButton, loading && styles.confirmButtonDisabled]}
          onPress={handleManualConfirmPayment}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.confirmButtonText}>Confirm Payment</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.cancelButton, loading && styles.cancelButtonDisabled]}
          onPress={handleCancel}
          disabled={loading}
        >
          <Text style={[styles.cancelButtonText, loading && styles.cancelButtonTextDisabled]}>
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    //backgroundColor: '#FFFFFF',
    padding: 16,
    marginTop: 10,
    marginHorizontal: 16,
    borderBottomColor:'#D1D5DB',
    borderBottomWidth:1
   // borderRadius: 8,
   // elevation: 2,
   // shadowColor: '#000',
    //shadowOffset: { width: 0, height: 1 },
   // shadowOpacity: 0.1,
   //shadowRadius: 2,
  },
  headerText: {
    marginLeft: 12,
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  // Summary Cards for Auto Mode
  summaryContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  summaryCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  totalOutstandingCard: {
    backgroundColor: '#E3F2FD', // Light blue
  },
  collectedAmountCard: {
    backgroundColor: '#E8F5E8', // Light green
  },
  remainingOutstandingCard: {
    backgroundColor: '#FFEBEE', // Light red
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  // Customer Info for Manual Mode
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
  // Orders Section
  ordersSection: {
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  orderDetail: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  settledAmount: {
    color: '#34C759',
  },
  balanceDueAmount: {
    color: '#FF3B30',
  },
  // Button Styles
  buttonContainer: {
    padding: 16,
    paddingTop: 8,
  },
  // Auto Mode Buttons
  proceedButton: {
    backgroundColor: '#34C759',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  proceedButtonDisabled: {
    backgroundColor: '#A0D468',
    opacity: 0.7,
  },
  proceedButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  switchButton: {
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  switchButtonDisabled: {
    backgroundColor: '#EEEEEE',
    borderColor: '#CCC',
    opacity: 0.7,
  },
  switchButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  switchButtonTextDisabled: {
    color: '#999',
  },
  // Manual Mode Buttons
  confirmButton: {
    backgroundColor: '#34C759',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  confirmButtonDisabled: {
    backgroundColor: '#A0D468',
    opacity: 0.7,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  cancelButtonDisabled: {
    backgroundColor: '#F5F5F5',
    borderColor: '#CCC',
    opacity: 0.7,
  },
  cancelButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
  },
  cancelButtonTextDisabled: {
    color: '#999',
  },
});

export default PaymentSettle;