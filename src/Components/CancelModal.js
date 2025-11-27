import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import Toast from 'react-native-toast-message';

const CancelOrderModal = ({isVisible, onClose, onConfirm, load, setLoad}) => {
  const [reason, setReason] = useState(''); // Track the input for cancellation reason

  const handleCancel = () => {
    setReason(''); // Clear the input
    onClose(); // Close the modal
  };

  const handleConfirm = () => {
    if (reason.trim()) {
      onConfirm(reason); // Pass the reason for cancellation
      setReason(''); // Clear the input after submitting
      onClose(); // Close the modal
    } else {
      Toast.show({
        type: 'error',
        text1: 'Please provide a reason for cancellation', // Show a toast if no reason is provided
      });
    }
  };

  return (
    <Modal
      visible={isVisible}
      animationType="fade"
      transparent={true}
      onRequestClose={handleCancel} // Close modal on hardware back button press
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Cancel order</Text>
          <Text style={styles.modalDescription}>
            Are you sure you want to cancel the order?
          </Text>

          {/* TextInput for cancellation reason */}
          <TextInput
            style={styles.textInput}
            value={reason}
            onChangeText={setReason}
            placeholder="Enter cancellation reason"
            placeholderTextColor="#C0C0C0"
            multiline
          />

          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleCancel}>
              <Text style={styles.buttonText}>NO</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.confirmButton]}
              onPress={handleConfirm}>
              <Text style={styles.buttonText}>YES</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Dark background with transparency
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalDescription: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
  },
  textInput: {
    height: 100,
    width: '100%',
    borderColor: '#ccc',
    color:'#000',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    marginBottom: 20,
    textAlignVertical: 'top',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    width: '45%',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f44336', // Red for cancel
  },
  confirmButton: {
    backgroundColor: '#4caf50', // Green for confirm
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default CancelOrderModal;
