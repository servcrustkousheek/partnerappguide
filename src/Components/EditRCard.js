import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { PutDataRequest } from '../Utils/APIKit';
import { SCREEN_HEIGHT } from '../Utils/Dimensions';
import { handleApiError } from '../ErrorScreens/HandleErrors';

const EditRCard = ({ visible, item, onClose, onSave }) => {
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [currentStatus, setCurrentStatus] = useState('');

  // Reset fields when item changes
  useEffect(() => {
    if (item) {
      setCurrentStatus(item.priceStatus || '');
      setPricePerUnit(item.pricePerUnit?.toString() || '');
    }
  }, [item]);

  const handleStatusToggle = () => {
    setCurrentStatus(currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
  };

  const handleSave = async () => {
    if (!item || !pricePerUnit) {
      Toast.show({
        type: "error",
        text1: "Please enter price per unit",
      });
      return;
    }

    const changes = {
      companyId: item.companyId,
      branchId: item.branchId,
      pricePerUnit: parseFloat(pricePerUnit),
      rowStatus: currentStatus,
      productId: item.productId,
      customerType: item.customerType,
    };

    try {
      const res = await PutDataRequest(`priceDetailsDs/updatePrice/${item.id}`, changes, 'default');
      if (res?.status === 200 || res?.status === 201) {
        Toast.show({
          type: "success",
          text1: "Product Updated Successfully",
        });
        onSave();
      }
    } catch (err) {
      console.error('Update error:', err);
      handleApiError(err, 'Error updating product');
    }
  };

  if (!item) return null;

  const isActive = currentStatus === 'ACTIVE';

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity 
          style={styles.modalOverlayTouchable}
          activeOpacity={1}
          onPress={onClose}
        />
        
        <View style={styles.bottomSheetContainer}>
          <View style={styles.bottomSheet}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerTitle}>{item.productName}</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              bounces={false}
              nestedScrollEnabled={true}
            >
              {/* Product Name Row */}
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Product Name</Text>
                <Text style={styles.infoValue}>{item.productName}</Text>
              </View>

              {/* Price Per Unit Row */}
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>₹ / CFT</Text>
                <TextInput
                  style={styles.priceInput}
                  value={pricePerUnit}
                  onChangeText={setPricePerUnit}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor="#999"
                />
              </View>

              {/* Status Section */}
              <View style={[
                styles.statusContainer,
                { backgroundColor: isActive ? '#d1fae5' : '#fee2e2' }
              ]}>
                <View style={styles.statusHeader}>
                  <Text style={styles.statusTitle}>Product Status</Text>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: isActive ? '#10b981' : '#ef4444' }
                  ]}>
                    <Text style={styles.statusBadgeText}>
                      {isActive ? 'Active' : 'In-Active'}
                    </Text>
                  </View>
                </View>

                <Text style={[
                  styles.statusDescription,
                  { color: isActive ? '#059669' : '#dc2626' }
                ]}>
                  {isActive 
                    ? 'This product is currently active and available for orders'
                    : 'This product is currently inactive and not available for orders'
                  }
                </Text>

                <TouchableOpacity
                  style={[
                    styles.toggleButton,
                    { backgroundColor: isActive ? '#ef4444' : '#10b981' }
                  ]}
                  onPress={handleStatusToggle}
                >
                  <Text style={styles.toggleButtonText}>
                    {isActive ? 'In-Active Product' : 'Active Product'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Save Button */}
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalOverlayTouchable: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  bottomSheetContainer: {
    height: SCREEN_HEIGHT * 0.5,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  bottomSheet: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeIcon: {
    fontSize: 24,
    color: '#666',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 80,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
  },
  infoValue: {
    fontSize: 16,
    color: '#000',
    fontWeight: '500',
  },
  priceInput: {
    fontSize: 16,
    color: '#000',
    fontWeight: '500',
    textAlign: 'right',
    minWidth: 80,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  statusContainer: {
    marginTop: 24,
    padding: 20,
    borderRadius: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  statusDescription: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  toggleButton: {
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: 'center',
    marginTop: 8,
  },
  toggleButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#008080',
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EditRCard;