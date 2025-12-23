import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SvgUri } from 'react-native-svg';
import {useNavigation} from '@react-navigation/native';
import Lasttopup from '../Lasttopup';
import { PostDataRequest } from '../../Utils/APIKit';
import CreditedPopup from '../CreditedPopup';
import DebitedPopup from '../DebitedPopup';

const PrebuyMetrix = ({ branchId, companyId }) => {
  const [activeTab, setActiveTab] = useState('credited');
   const [showTopupModal, setShowTopupModal] = useState(false);
    const [showCreditTopupModal, setShowCreditTopupModal] = useState(false);
        const [showDebitTopupModal, setShowDebitTopupModal] = useState(false);
   const [selectedTopUpId, setSelectedTopUpId] = useState(null);
   const [Transactiondata,setTransactiondata] = useState([]);
    const [loading, setLoading] = useState(true);
 const navigation = useNavigation();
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
        console.log("TrasactionDetailsPrebuy metrixs:", res.data.Items);

        // If response contains data array
        if (Array.isArray(res.data.Items)) {
          setTransactiondata(res.data.Items);
        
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
  const filteredTransactions = Transactiondata.filter(t => {
  const type = t.amountAdded > 0 ? 'credited' : 'debited';
  return type === activeTab;
});

  const renderTransactionItem = ({ item }) => (
    <View style={styles.transactionCard}>
      <View style={styles.transactionLeft}>
        <Text style={styles.transactionDate}>{item.displayDate}</Text>
                  {item.amountAdded > 0 ? (
                <TouchableOpacity 
                onPress={()=>{
          
          setSelectedTopUpId(item.rowId)
           setShowCreditTopupModal(true)
                }} 
                 style={{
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
                <TouchableOpacity onPress={()=>{

          setSelectedTopUpId(item.rowId)
           setShowDebitTopupModal(true)
                }}>
                <Text style={styles.deductionText}>Deduction: : {item.totalDeduction.toLocaleString('en-IN')}</Text>
                </TouchableOpacity>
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
        {/* Header Card */}
        <TouchableOpacity 
         style={styles.headerCard} activeOpacity={0.9}
           onPress={() => setShowTopupModal(true)}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.headerLabel}>Total Advance Given</Text>
              <Text style={styles.headerAmount}>₹1,00,000</Text>
            </View>
            <View style={{justifyContent:'center',alignItems:'center'}}>
            <SvgUri
  uri={'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/chevron-down.svg'}
  height={28}
  width={28}
  style={{ transform: [{ rotate: '270deg' }] }} 
/>
</View>
          </View>
        </TouchableOpacity>

        {/* Metrics Cards */}
        <View style={styles.metricsContainer}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Amount Utilized</Text>
            <Text style={styles.metricAmount}>₹ 96,525</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Current Balance</Text>
            <Text style={styles.metricAmount}>₹ 3,475</Text>
          </View>
        </View>

        {/* Transactions Section */}
        <View style={styles.transactionsSection}>
          <View style={styles.transactionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('recentTransactions', {
  companyId: companyId,
  branchId: branchId,
})}
            >
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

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
            {/* Lasttopup Modal */}
              <CreditedPopup 
        visible={showCreditTopupModal}
        onClose={() => setShowCreditTopupModal(false)}
          topUpId={selectedTopUpId} 
        companyId={companyId}
        branchId={branchId}
      />


              <DebitedPopup 
        visible={showDebitTopupModal}
        onClose={() => setShowDebitTopupModal(false)}
          topUpId={selectedTopUpId} 
        companyId={companyId}
        branchId={branchId}
      />
      <Lasttopup 
        visible={showTopupModal}
        onClose={() => setShowTopupModal(false)}
        companyId={companyId}
        branchId={branchId}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
   // paddingHorizontal: 16,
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
    gap: 12,
    marginBottom: 16,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  tabActive: {
    backgroundColor: '#0d9488',
    borderColor: '#0d9488',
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
    color: '#10b981',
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

export default PrebuyMetrix;