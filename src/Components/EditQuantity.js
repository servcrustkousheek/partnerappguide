// components/EditQuantityModal.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import Toast from 'react-native-toast-message';
import { PutDataRequest } from '../Utils/APIKit';
import BottomSheet from './CustomBottomSheet';
import { SCREEN_HEIGHT,SCREEN_WIDTH } from '../Utils/Dimensions';
const { width } = Dimensions.get('window');

const STATUS = [
  { label: "ACTIVE", value: "ACTIVE" },
  { label: "INACTIVE", value: "INACTIVE" },
];

const EditQuantity = ({ visible, item, onClose, onSave }) => {
  const [status, setStatus] = useState('');
  const [openModal, setOpenModal] = useState(false);

  // Reset status when item changes
  useEffect(() => {
    if (item) {
      setStatus(item.status);
    }
  }, [item]);

  const handleSave = async () => {
    if (!item || !status) return;

    const changes = {
      // id: item.id,
      // companyId: item.companyId,
      // branchId: item.branchId,
      // quantityValue: item.quantityValue,
      // quantityStatus: status,
      // categoryType: item.categoryType
          id: item.id,
      companyId: item.companyId,
      branchId: item.branchId,
      tyretypeMasterId:item.tyretypeMasterId,
      status: status,
      capacityCft:item.capacityCft,
      capacityTon:item.capacityTon,
      tyreTypeName:item.tyreTypeName
    };

    try {
     // const res = await PutDataRequest(`quantity/${item.id}`, changes, 'default');
     const res = await PutDataRequest(`tyreType/${item.id}`, changes, 'default');
      if (res?.status === 200 || res?.status === 201) {
        Toast.show({
          type: "success",
          text1: "Status Updated Successfully",
        });
        onSave();
      }
    } catch (err) {
      console.error('Update error:', err);
     handleApiError(err, 'Error fetching order counts');
    }
  };

  if (!item) return null;

  return (

    <BottomSheet setOpenModal={setOpenModal} title="Edit" closeOnBackdropPress={false}>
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    // backgroundColor: 'white',
    // borderRadius: 20,
    // padding: 20,
    // width: width * 0.9,
    // alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 24,
    color: '#000',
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

export default EditQuantity;