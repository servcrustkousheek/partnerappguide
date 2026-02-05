import {View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  ActivityIndicator} from 'react-native';
import React, { useEffect, useState } from 'react';
import { PostDataRequest } from '../Utils/APIKit';
import { useNavigation } from '@react-navigation/native';
import { handleApiError } from '../ErrorScreens/HandleErrors';

const RecentTransactions = ({ route}) => {
  const { companyId, branchId } = route.params;
   const navigation = useNavigation();
      const [Transactiondetailsdata, setTransactiondetails] = useState([]);
        const [activeTab, setActiveTab] = useState('credited');
      const [loading, setLoading] = useState(true);
      useEffect(()=>{
TransactionDetails();
      },[])
    const TransactionDetails = () => {
  setLoading(true); // always set loading at start

  const body = {
    companyId: companyId,
    branchId: branchId,
    limit: 10,
    currentPage: 1,
  };

  console.log("Body request :", body);

  PostDataRequest(
    "prebuyTrack/fetchDetailsForPrebuyMetricsScreen",
    body,
    "onboard"
  )
    .then((res) => {
      if (res?.status === 200 || res?.status === 201) {
        console.log("LatestTopupDetails:", res.data.Items);

        // If response contains data array
        if (Array.isArray(res.data.Items)) {
               console.log("TrasactionDetails:", res.data.Items);
          setTransactiondetails(res.data.Items);
        }
      } else {
        console.log("Unexpected response:", res);
      }
    })
    .catch((err) => {
      console.error("Error fetching prebuy details:", err);
       handleApiError(err, 'Error fetching aggregate types');
    })
    .finally(() => {
      setLoading(false);
    });
};

       if (loading) {
          return (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4A90E2" />
            </View>
          );
        }
  //const filteredTransactions = Transactiondata.filter(t => t.amountAdded === activeTab);
  const filteredTransactions = Transactiondetailsdata.filter(t => {
  const type = t.amountAdded > 0 ? 'credited' : 'debited';
  return type === activeTab;
});

  const renderTransactionItem = ({ item }) => (
    <View style={styles.transactionCard}>
      <View style={styles.transactionLeft}>
        <Text style={styles.transactionDate}>{item.displayDate}</Text>
              {item.amountAdded > 0 ? (
          <TouchableOpacity   style={{
     height: 30,
     marginTop: 4,
      paddingHorizontal: 10,
      backgroundColor: '#DCFCE7',
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 6,
      alignSelf: 'flex-start',  // Only takes space it needs
  }}>
          <Text style={styles.creditText}>+₹{item.amountAdded.toLocaleString('en-IN')}</Text>
          </TouchableOpacity>
        ) : (
     null
        )}
        {item.amountAdded ===0 && (
          <Text style={styles.orderId}>{item.orderId}</Text>
        )}
      </View>
      <View style={styles.transactionRight}>
        <Text style={styles.transactionAmount}>₹{item.outstanding.toLocaleString('en-IN')}</Text>
        {item.amountAdded === 0 ? (
          <Text style={styles.deductionText}>Deduction: : {item.totalDeduction.toLocaleString('en-IN')}</Text>
        )
        :
        null
        }
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Transactions Section */}
        <View style={styles.transactionsSection}>

          {/* Tabs */}
          <View style={styles.tabsContainer}>
            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === 'credited' && styles.tabActive,
              ]}
              onPress={() => setActiveTab('credited')}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'credited' && styles.tabTextActive,
                ]}
              >
                Credited
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === 'debited' && styles.tabActive,
              ]}
              onPress={() => setActiveTab('debited')}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'debited' && styles.tabTextActive,
                ]}
              >
                Debited
              </Text>
            </TouchableOpacity>
          </View>

          {/* Transaction List */}
          <FlatList
            data={filteredTransactions}
            renderItem={renderTransactionItem}
            keyExtractor={item => item.rowId}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:'#FDFDFDEB'
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  headerCard: {
    backgroundColor: '#14b8a6',
    borderRadius: 10,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
   alignItems: 'center'
  },
  headerLabel: {
    color: '#CCFBF1',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  headerAmount: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  metricsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 28,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  metricLabel: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },
  metricAmount: {
    color: '#1e293b',
    fontSize: 24,
    fontWeight: '700',
  },
  transactionsSection: {
    paddingBottom: 24,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
   
  },
  sectionTitle: {
    color: '#1e293b',
    fontSize: 20,
    fontWeight: '700',
  },
  viewAll: {
    color: '#14b8a6',
    fontSize: 14,
    fontWeight: '600',
  },
tabsContainer: {
  flexDirection: 'row',
  gap: 8,
  marginBottom: 16,
 backgroundColor: '#EEEEEE',
  borderRadius: 30,
},
  tab: {
  flex: 1,
  paddingVertical: 20,
  borderRadius: 30,
  backgroundColor: '#EEEEEE',
  borderWidth: 0,
  justifyContent: 'center',
  alignItems: 'center',
},
  tabActive: {
  backgroundColor: '#0d9488',
  borderWidth: 0,
},
tabText: {
  color: '#64748b',
  fontSize: 14,
  fontWeight: '600',
},
  tabTextActive: {
    color: '#fff',
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
     borderWidth: 1,
  borderColor: '#e2e8f0',
  },
  transactionLeft: {
    flex: 1,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionDate: {
    color: '#1e293b',
    fontSize: 14,
    fontWeight: '600',
  },
  orderId: {
    color: '#14b8a6',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  transactionAmount: {
    color: '#1e293b',
    fontSize: 15,
    fontWeight: '700',
  },
  creditText: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '600',
    //marginTop: 4,
  },
  deductionText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  separator: {
    height: 0,
  },
});

export default RecentTransactions;
