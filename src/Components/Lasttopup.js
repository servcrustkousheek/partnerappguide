import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { PostDataRequest } from '../Utils/APIKit';

const Lasttopup = ({ visible, onClose, companyId, branchId }) => {
  const [topupsList, setTopupsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (visible) {
      LatestTopupDetails();
    }
  }, [visible]);

  const LatestTopupDetails = () => {
    const body = {
      companyId: companyId,
      branchId: branchId,
    };

    console.log('body request ::', body);
    PostDataRequest('prebuyTopup/fetchLatestThreeTopups', body, 'onboard')
      .then(res => {
        if (res?.status === 200 || res?.status === 201) {
          console.log('LatestTopupDetails', res);
          if (res.data && res.data.length > 0) {
            // Get last 3 topups (or however many are available)
            setTopupsList(res.data.slice(0, 3));
          }
        }
      })
      .catch(err => {
        console.error('Error fetching prebuy details:', err);
      })
      .finally(() => setLoading(false));
  };

  const formatDate = dateString => {
    // Format date if needed, assuming date format like "01-07-2025"
    return dateString;
  };

  const formatAmount = amount => {
    if (!amount) return '₹0';
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Last 3 Topups</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView style={styles.topupsList} showsVerticalScrollIndicator={false}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#14b8a6" />
              </View>
            ) : topupsList.length > 0 ? (
              topupsList.map((item, index) => (
                <View key={item.id || index} style={styles.topupItem}>
                  <View style={styles.topupLeft}>
                    <Text style={styles.topupDate}>
                      {formatDate(item.date || item.createdAt)}
                    </Text>
                    <Text style={styles.topupModified}>
                      Modified By: {item.modifiedBy || 'Operator'}
                    </Text>
                  </View>
                  <Text style={styles.topupAmount}>
                    +{formatAmount(item.topupAmount)}
                  </Text>
                </View>
              ))
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No topups available</Text>
              </View>
            )}
          </ScrollView>

          {/* Close Button */}
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={onClose}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '100%',
    maxHeight: '80%',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  modalHeader: {
    backgroundColor: '#14b8a6',
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  closeIcon: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '300',
  },
  topupsList: {
    padding: 16,
    maxHeight: 350,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  topupItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  topupLeft: {
    flex: 1,
  },
  topupDate: {
    color: '#1e293b',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  topupModified: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '500',
  },
  topupAmount: {
    color: '#10b981',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 12,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '500',
  },
  closeButton: {
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  closeButtonText: {
    color: '#1e293b',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Lasttopup;