import { View, Text, Modal, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import React, { useEffect, useState } from 'react';
import { GetDataRequest } from '../Utils/APIKit';

const DebitedPopup = ({ visible, onClose, topUpId }) => {
  const [loading, setLoading] = useState(true);
  const [DebitedData, setDebitedData] = useState(null);

  useEffect(() => {
    if (visible) {
      fetchDebitDetails();
    }
  }, [visible]);

  const fetchDebitDetails = async () => {
    setLoading(true);
    try {
      const response = await GetDataRequest(
        `prebuyTrack/${topUpId}`,
        null,
        'onboard',
      );
      console.log('CreditedPopup api :', response);
      if (response?.status === 200 || response?.status === 201) {
        console.log('TransactionDetailsPrebuy metrics:', response.data);
        setDebitedData(response.data);
      } else {
        console.log('Unexpected response:', response);
      }
    } catch (err) {
      console.error('Error fetching prebuy details:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return `+₹${(amount / 1).toLocaleString('en-IN')}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Teal Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Order Details</Text>
              <Text style={styles.headerDate}>
                {DebitedData?.createdAt
                  ? formatDate(DebitedData.createdAt)
                  : ''}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View style={styles.content}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#1BA8A1" />
              </View>
            ) : (
              <>
                {/* Amount Section */}
                <View style={styles.amountSection}>
                  <Text style={styles.sectionTitle}>Order ID</Text>
                  <View style={styles.amountRow}>
                    <Text style={styles.amountValue}>
                      {DebitedData?.orderId || ''}
                    </Text>
                  </View>
                </View>

                {/* Details Section */}
                <View style={styles.detailsSection}>
                  <Text style={styles.sectionTitle}>Order Details</Text>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Product Value</Text>
                    <Text style={styles.detailValue}>
                      {DebitedData?.orderValue || ''}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Logistics</Text>
                    <Text style={styles.detailValue}>{DebitedData?.logisticsValue}</Text>
                  </View>
<View style={{borderColor:'black',borderWidth:0.2}}></View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Total Invoice</Text>
                    <Text style={styles.detailValue}>{DebitedData?.id || ''}</Text>
                  </View>
                  <View style={{borderColor:'black',borderWidth:0.2}}></View>
                   <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Balance</Text>
                    <Text style={styles.detailValue}>{DebitedData?.remainingBalance || ''}</Text>
                  </View>
                </View>

                {/* Close Button */}
                <TouchableOpacity
                  style={styles.closeButtonContainer}
                  onPress={onClose}
                >
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 500,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    backgroundColor: '#1BA8A1',
    paddingVertical: 24,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: 'white',
    marginBottom: 8,
  },
  headerDate: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '400',
  },
  closeButton: {
    fontSize: 32,
    color: 'white',
    fontWeight: '300',
    lineHeight: 36,
  },
  content: {
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  amountSection: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '400',
  },
  amountValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#22C55E',
  },
  detailsSection: {
    borderWidth: 1.5,
    borderColor: '#C8F0ED',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#F0FFFE',
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '400',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'right',
    flex: 1,
  },
  closeButtonContainer: {
    borderWidth: 1.5,
    borderColor: '#DDD',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});

export default DebitedPopup;