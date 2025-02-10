// import React, { useState } from 'react';
// import { View, StyleSheet } from 'react-native';
// import { Dropdown } from 'react-native-element-dropdown';


// const data = [
//   { label: 'Option 1', value: '1' },
//   { label: 'Option 2', value: '2' },
//   { label: 'Option 3', value: '3' },
// ];

// const EditProduct = () => {
//   const [value, setValue] = useState(null);

//   return (
//     <View style={styles.container}>
//       <Dropdown
//         style={styles.dropdown}
//         data={data}
//         labelField="label"
//         valueField="value"
//         placeholder="Select an option"
//         value={value}
//         onChange={(item) => setValue(item.value)}
//       />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, justifyContent: 'center', padding: 16 },
//   dropdown: { height: 50, borderColor: 'gray', borderWidth: 1, borderRadius: 8, paddingHorizontal: 8 },
// });

// export default EditProduct;

import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import Toast from 'react-native-toast-message';
import { PutDataRequest } from '../Utils/APIKit';

const { width } = Dimensions.get('window');

const STATUS = [
  { label: 'ACTIVE', value: 'ACTIVE' },
  { label: 'INACTIVE', value: 'INACTIVE' }
];

const EditProduct = ({ changes, setChanges, onClose, onConfirm, setLoading }) => {
  const [error, setError] = useState(false);

  const handleUpdate = async () => {
    if (!changes?.productStatus) {
      setError(true);
      return;
    }

    setLoading(true);
    try {
      const response = await PutDataRequest(`/products/${changes?.id}`, changes, 'default');
      
      if (response?.status === 200 || response?.status === 201) {
        Toast.show({
          type: 'success',
          text1: 'Status Updated Successfully'
        });
        onConfirm();
      } else {
        throw new Error('Update failed');
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: err.response?.data?.error || 'Failed to update status'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError(false);
    onClose();
  };

  return (
    <Modal
      visible={changes?.visibility}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={handleClose}
      >
        <TouchableWithoutFeedback>
          <View style={styles.modalContent}>
            <View style={styles.header}>
              <Text style={styles.title}>Edit Product</Text>
              <TouchableOpacity onPress={handleClose}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.form}>
              <Text style={[styles.label, error && styles.errorLabel]}>
                Status*
              </Text>
              <Dropdown
                style={[styles.dropdown, error && styles.errorDropdown]}
                data={STATUS}
                labelField="label"
                valueField="value"
                value={changes?.productStatus}
                onChange={item => {
                  setError(false);
                  setChanges({
                    ...changes,
                    productStatus: item.value
                  });
                }}
                placeholder="Select Status"
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
              />
              {error && (
                <Text style={styles.errorText}>
                  Please select a status
                </Text>
              )}
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleUpdate}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={handleClose}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContent: {
    width: width * 0.9,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000'
  },
  closeButton: {
    fontSize: 24,
    color: '#666',
    padding: 5
  },
  form: {
    marginBottom: 20
  },
  label: {
    fontSize: 16,
    color: '#000',
    marginBottom: 8
  },
  errorLabel: {
    color: 'red'
  },
  dropdown: {
    height: 50,
    borderColor: '#E8E8E8',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 4
  },
  errorDropdown: {
    borderColor: 'red'
  },
  placeholderStyle: {
    color: '#999'
  },
  selectedTextStyle: {
    color: '#000',
    fontSize: 16
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 4
  },
  buttonContainer: {
    gap: 10
  },
  saveButton: {
    backgroundColor: '#008080',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center'
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600'
  },
  cancelButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8E8E8'
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500'
  }
});

export default EditProduct;