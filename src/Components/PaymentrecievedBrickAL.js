import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, StyleSheet, Linking } from 'react-native';
import React, { useState, useEffect } from 'react';
import { GetDataRequest } from '../Utils/APIKit';
import { handleApiError } from '../ErrorScreens/HandleErrors';
import { useNavigation } from '@react-navigation/native';
import { SvgUri } from 'react-native-svg';
import Toast from 'react-native-toast-message';

const PaymentrecievedBrickAL = ({ route }) => {
  const { PaymentrecievedId,Catogerytype } = route.params;
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  const fetchPaymentDetails = async () => {
      const referenceType =
       Catogerytype === 'aggregates' ? 'company' : Catogerytype;
   
     const params = {
       id: PaymentrecievedId,
       referenceType,
     };
         
       try {
         const res = await PostDataRequest(
           "orders/partnerPaymentDetailsByOrderId",
           params,
        'default',
      );
      if (res && (res.status === 200 || res.status === 201)) {
        console.log('Payment Aggregat/logistics data:', res.data);
        setPaymentData(res.data);
       
      }
    } catch (err) {
      console.error('Payment data error:', err);
      handleApiError(err, 'Error fetching payment details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentDetails();
  }, [PaymentrecievedId]);



    // Handle file download
    const handleDownloadReport = async (report) => {
      try {
        console.log('Downloading sai from:', report);
  
        // Make the API request to get the file
         const response = await GetDataRequest(
          `orders/getAttachment/${report}`,
          null,
           'default',
        );
   console.log('download sai url :', response);
        if (response && (response.status === 200 || response.status === 201)) {
          // If your API returns a URL or direct download, handle it here
          Toast.show({

            type: 'success',
            text1: 'Download Started',
            text2: `${response.data?.fileName}`,
          });
  
          // If the response contains a download URL, open it
          if (response.data?.url) {
            await Linking.openURL(response.data.url);
          } else if (typeof response === 'string') {
            // Handle direct URL response
            await Linking.openURL(response);
          }
  
          console.log('Download report:', report);
        }
      } catch (err) {
        console.error('Download error:', err);
        Toast.show({
          type: 'error',
          text1: 'Download Failed',
          text2: 'Unable to download the report',
        });
        handleApiError(err, 'Error downloading report');
      } finally {
        setDownloadingId(null);
      }
    };
  

  const handleClose = () => {
    navigation.goBack();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#298573" />
      </View>
    );
  }

  if (!paymentData) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>No payment details found</Text>
      </View>
    );
  }

  // Calculate total amount
  const productValue = paymentData.payoutToCompany || 0;
  const logistics = paymentData.payoutToLogistics || 0;
  const totalAmount = productValue + logistics;

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return dateString;
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.orderId}>{paymentData.orderId}</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Product Information */}
        <View style={styles.section}>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Product Name</Text>
            <Text style={styles.value}>{paymentData.productName || '-'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Colloquial Name</Text>
            <Text style={styles.value}>{paymentData.colloquialName || '-'}</Text>
          </View>
           <View style={styles.infoRow}>
            <Text style={styles.label}>Brand Name</Text>
            <Text style={styles.value}>{paymentData.brandName || '-'}</Text>
          </View>
            <View style={styles.infoRow}>
            <Text style={styles.label}>Dimension</Text>
            <Text style={styles.value}>{paymentData.dimension || '-'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Quantity</Text>
            <Text style={styles.value}>{paymentData.quantity || '-'} CFT</Text>
          </View>
        </View>

        {/* Bill Amount Section */}
        <View style={styles.billSection}>
          <Text style={styles.billTitle}>Bill Amount</Text>
          {Catogerytype === 'aggregates' ? (
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Product Value</Text>
            <Text style={styles.billValue}>₹{productValue.toLocaleString('en-IN')}</Text>
          </View>
          ):
          (
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Logistics</Text>
            <Text style={styles.billValue}>{logistics}</Text>
          </View>
          )}
          
         
        </View>

        {/* Transaction Details Section */}
        <View style={styles.transactionSection}>
          <Text style={styles.transactionTitle}>Transaction Details</Text>
          
          <View style={styles.transactionRow}>
            <Text style={styles.transactionLabel}>Settlement Type</Text>
             {Catogerytype === 'aggregates' ? (
            <Text style={styles.transactionValue}>
              {paymentData.productSettlementType  || '-'}
            </Text>
             )
             :
             (
  <Text style={styles.transactionValue}>
              {paymentData.logisticsSettleType || '-'}
            </Text>
             )}
          </View>
          
          <View style={styles.transactionRow}>
            <Text style={styles.transactionLabel}>Settlement Date</Text>
 {Catogerytype === 'aggregates' ? (
            <Text style={styles.transactionValue}>
              {formatDate(paymentData.productSettlementDate)}
            </Text>
 )
 :
 (
   <Text style={styles.transactionValue}>
              {formatDate(paymentData.logisticsSettlementDate)}
            </Text>
 )}
          </View>
          
          <View style={styles.transactionRow}>
            <Text style={styles.transactionLabel}>Transaction ID</Text>
            {Catogerytype === 'aggregates' ? (
            <Text style={styles.transactionValue}>
              {paymentData.productTransactionId || '-'}
            </Text>
            )
            :
            (
                <Text style={styles.transactionValue}>
              {paymentData.logisticsTransactionId || '-'}
            </Text>
           

            )}
          </View>
          {paymentData.screenshotLocation !== null ?(
            <TouchableOpacity   onPress={() => {
 handleDownloadReport(paymentData.screenshotLocation)
            }}>
           <View style={styles.statusSection}>
           
                     <SvgUri
                     style={{marginRight:5}}
                       uri={
                         'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/icon-_lucide_download.svg'
                       }
                     />
              <Text style={{color:'#148B7E',marginLeft:10,fontSize:16}}>Download receipt</Text>
            </View>
            </TouchableOpacity>
          )
          :
          null
            }
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  errorText: {
    fontSize: 16,
    color: '#999',
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  orderId: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  closeButton: {
    padding: 8,
  },
  closeText: {
    fontSize: 24,
    color: '#6B7280',
    fontWeight: '300',
  },
  section: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
  },
  billSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  billTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  billLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
  },
  billValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#D1D5DB',
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#10B981',
  },
  transactionSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#ECFDF5',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  transactionLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
  },
  transactionValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
  },
  statusSection: {
    marginVertical:15,
    marginBottom: 20,
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#148B7E',
    alignItems:'center',
    flexDirection:'row',
    justifyContent:'center'
    
  },
  statusLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 8,
  },
  statusValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});

export default PaymentrecievedBrickAL;