import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import Toast from 'react-native-toast-message';
import { PutDataRequest } from '../Utils/APIKit';
import BottomSheet from './CustomBottomSheet';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../Utils/Dimensions';
import { handleApiError } from '../ErrorScreens/HandleErrors';

const STATUS = [
  { label: "ACTIVE", value: "ACTIVE" },
  { label: "INACTIVE", value: "INACTIVE" },
];

const EditProductBricks = ({ visible, item, onClose, onSave, setLoading }) => {
  const [status, setStatus] = useState('');
  const [openModal, setOpenModal] = useState(false);

  // Reset status when item changes
  useEffect(() => {
    if (item) {
      setStatus(item.rowStatus);
    }
  }, [item]);

  const handleSave = async () => {
    if (!item || !status) return;

   const changes = {
      companyId: item.companyId,
      branchId: item.branchId,
      productMasterId: item.productMasterId,
      subcategoryMasterId: item.colloquialName === "-" ? null : item.subcategoryMasterId,
      brand:item.brand === "-" ? null : item.brand,
      dimensionMasterId: item.dimensionMasterId,
      tyretypeMasterId: item.tyretypeMasterId,
      pricePerUnitExclPfCharges: item.pricePerUnitExclPfCharges,
      rowStatus: status,
    };

    try {
      console.log("updated status :: ",changes)
      setLoading(true);
      const response = await PutDataRequest(`productCatalogue/${item.id}`, changes, 'default');
      
      if (response?.status === 200 || response?.status === 201) {
        Toast.show({
          type: "success",
          text1: "Status Updated Successfully",
        });
        onSave();
      } else {
        throw new Error('Update failed');
      }
    } catch (err) {
      console.error('Update error:', err);
      handleApiError(err, 'Error updating product status');
    } finally {
      setLoading(false);
    }
  };

  if (!item || !visible) return null;

  return (
    <BottomSheet setOpenModal={setOpenModal} title="Edit Product" closeOnBackdropPress={false}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ height: SCREEN_HEIGHT * 0.4, paddingHorizontal: 15, backgroundColor: "transparent" }}>
          <View style={styles.modalContent}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Status *</Text>
              <Dropdown
                style={styles.dropdown}
                data={STATUS}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="Select Status"
                value={status}
                onChange={item => setStatus(item.value)}
                placeholderStyle={styles.dropdownPlaceholder}
                selectedTextStyle={styles.dropdownSelectedText}
              />
            </View>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  modalContent: {
    // Container styles handled by BottomSheet
  },
  inputContainer: {
    width: '100%',
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    marginBottom: 8,
    color: '#666',
  },
  dropdown: {
    height: 50,
    borderColor: '#E5E5E5',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F8F9FA',
  },
  dropdownPlaceholder: {
    fontSize: 16,
    color: '#999',
  },
  dropdownSelectedText: {
    fontSize: 16,
    color: '#000',
  },
  saveButton: {
    backgroundColor: '#008080',
    width: '100%',
    padding: 15,
    borderRadius: 28,
    alignItems: 'center',
    marginBottom: 12,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    width: '100%',
    padding: 15,
    borderRadius: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#7E8AAD',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
  },
});

export default EditProductBricks;