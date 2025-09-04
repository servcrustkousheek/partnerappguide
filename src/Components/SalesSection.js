import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import Container from './Container';
import Card from './Card';
import { PostDataRequest } from '../Utils/APIKit';
import { handleApiError } from '../ErrorScreens/HandleErrors';

const SalesSection = ({ activeTab, onlineSalesData, directSalesData }) => {
  const formatValue = (amount, count) => {
    return `₹${amount?.toLocaleString() || '0'}/${count || 0}`;
  };

  if (activeTab === 'online') {
    return (
      <>
        <SalesDataRow
          label="Quantity Sold"
          value={`${onlineSalesData.totalQtySold || 0} in Tons`}
          icon="quantity_icon"
        />
        <SalesDataRow
          label="Net Banking"
          value={formatValue(
            onlineSalesData.ordersCountOnPaymentMode?.OTHERS?.amount,
            onlineSalesData.ordersCountOnPaymentMode?.OTHERS?.count
          )}
          icon="banking_icon"
        />
        <SalesDataRow
          label="UPI"
          value={formatValue(
            onlineSalesData.ordersCountOnPaymentMode?.UPI?.amount,
            onlineSalesData.ordersCountOnPaymentMode?.UPI?.count
          )}
          icon="upi_icon"
        />
        <SalesDataRow
          label="EPOD"
          value={formatValue(
            onlineSalesData.ordersCountOnPaymentMode?.EPOD?.amount,
            onlineSalesData.ordersCountOnPaymentMode?.EPOD?.count
          )}
          icon="epod_icon"
        />
        <SalesDataRow
          label="POD"
          value={formatValue(
            onlineSalesData.ordersCountOnPaymentMode?.PAYONDELIVERY?.amount,
            onlineSalesData.ordersCountOnPaymentMode?.PAYONDELIVERY?.count
          )}
          icon="pod_icon"
        />
      </>
    );
  }

  const parsePaymentMode = (value) => {
    if (!value) return { amount: 0, count: 0 };
    const [amount, count] = value.split('/').map(str => str.trim());
    return {
      amount: parseFloat(amount) || 0,
      count: parseInt(count) || 0
    };
  };

  return (
    <>
      <SalesDataRow
        label="Sales Volume"
        value={`${directSalesData.totalQtySoldDS || 0} in Tons`}
        icon="sales_icon"
      />
      <SalesDataRow
        label="UPI"
        value={formatValue(
          parsePaymentMode(directSalesData.ordersCountOnPaymentModeDS?.UPI).amount,
          parsePaymentMode(directSalesData.ordersCountOnPaymentModeDS?.UPI).count
        )}
        icon="upi_icon"
      />
      <SalesDataRow
        label="EPOD"
        value={formatValue(
          parsePaymentMode(directSalesData.ordersCountOnPaymentModeDS?.EPOD).amount,
          parsePaymentMode(directSalesData.ordersCountOnPaymentModeDS?.EPOD).count
        )}
        icon="epod_icon"
      />
      <SalesDataRow
        label="POD"
        value={formatValue(
          parsePaymentMode(directSalesData.ordersCountOnPaymentModeDS?.PAYONDELIVERY).amount,
          parsePaymentMode(directSalesData.ordersCountOnPaymentModeDS?.PAYONDELIVERY).count
        )}
        icon="pod_icon"
      />
      <SalesDataRow
        label="Credit"
        value={formatValue(
          parsePaymentMode(directSalesData.ordersCountOnPaymentModeDS?.CREDIT).amount,
          parsePaymentMode(directSalesData.ordersCountOnPaymentModeDS?.CREDIT).count
        )}
        icon="credit_icon"
      />
    </>
  );
};

const fetchSalesData = async (companyId, dateRange, branchId) => {
  try {
    const params = {
      companyId,
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      branchId
    };

    // Fetch online sales data
    const onlineSalesRes = await PostDataRequest(
      "dashBoard/fetchOrderCountsOnPaymentModeForDashBoard", 
      params,
      'default'
    );

    // Fetch direct sales data
    const directSalesRes = await PostDataRequest(
      "dashBoard/newDashBoardDetails", 
      params,
      'default'
    );

    return {
      onlineSales: onlineSalesRes.data || {},
      directSales: directSalesRes.data || {}
    };
  } catch (error) {
    console.error('Error fetching sales data:', error);
    handleApiError(error, 'Error fetching order counts');
    throw error;
  }
};

const SalesDataRow = ({ label, value, icon }) => (
  <Container height={70} bgColor="white">
    <View style={styles.salesDataRow}>
      <View style={styles.salesDataInfo}>
        <Text style={styles.salesDataLabel}>{label}</Text>
        <Text style={styles.salesDataValue}>{value}</Text>
      </View>
      <Image source={{ uri: icon }} style={styles.salesDataIcon} />
    </View>
  </Container>
);

const styles = {
  salesDataRow: {
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center'
  },
  salesDataInfo: {
    flex: 1
  },
  salesDataLabel: {
    fontSize: 14,
    color: '#666'
  },
  salesDataValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4
  },
  salesDataIcon: {
    width: 24,
    height: 24
  }
};

export default SalesSection;