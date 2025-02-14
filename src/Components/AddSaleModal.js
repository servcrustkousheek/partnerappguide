// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TextInput,
//   TouchableOpacity,
//   Modal,
//   ScrollView,
//   ActivityIndicator,
//   Image,
// } from 'react-native';

// import { PostDataRequest } from '../../Utils/APIKit';
// import Toast from 'react-native-toast-message';
// import { Dropdown } from 'react-native-element-dropdown';

// const AddSaleModal = ({ visible, onClose, companyId, branchId, onSaleAdded }) => {
//   // Form states
//   const [name, setName] = useState('');
//   const [phoneNumber, setPhoneNumber] = useState('');
//   const [selectedPayMode, setSelectedPayMode] = useState('UPI');
//   const [aggregateType, setAggregateType] = useState('');
//   const [quantity, setQuantity] = useState('');
//   const [vehicleNumber, setVehicleNumber] = useState('');
//   const [amount, setAmount] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [errors, setErrors] = useState({});

//   const payModes = ['UPI', 'POD', 'CR'];

//   // Validation functions
//   const validatePhoneNumber = (number) => {
//     const phoneRegex = /^(\+91)?[6-9]\d{9}$/;
//     return phoneRegex.test(number);
//   };

//   const validateVehicleNumber = (number) => {
//     const vehicleRegex = /^[A-Z]{2}\d{2}[A-Z]{1,2}\d{4}$/;
//     return vehicleRegex.test(number);
//   };

//   const validateForm = () => {
//     const newErrors = {};
    
//     if (!name.trim()) newErrors.name = 'Name is required';
//     if (!phoneNumber) newErrors.phoneNumber = 'Phone number is required';
//     else if (!validatePhoneNumber(phoneNumber)) {
//       newErrors.phoneNumber = 'Invalid phone number format';
//     }
//     if (!aggregateType) newErrors.aggregateType = 'Aggregate type is required';
//     if (!quantity) newErrors.quantity = 'Quantity is required';
//     if (!vehicleNumber) newErrors.vehicleNumber = 'Vehicle number is required';
//     else if (!validateVehicleNumber(vehicleNumber)) {
//       newErrors.vehicleNumber = 'Invalid vehicle number format';
//     }
//     if (!amount) newErrors.amount = 'Amount is required';

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async () => {
//     if (!validateForm()) return;

//     setLoading(true);
//     try {
//       const body = {
//         companyId,
//         branchId,
//         customerName: name,
//         productId: aggregateType,
//         quantityValueDs: parseFloat(quantity),
//         phoneNumber,
//         paymentMode: selectedPayMode,
//         vehicleNumber,
//         billAmount: parseFloat(amount),
//       };

//       const response = await PostDataRequest('orders/create', body, 'default');
      
//       if (response?.status === 200 || response?.status === 201) {
//         Toast.show({
//           type: 'success',
//           text1: 'Success',
//           text2: 'Sale added successfully',
//         });
//         onSaleAdded();
//         onClose();
//       }
//     } catch (error) {
//       Toast.show({
//         type: 'error',
//         text1: 'Error',
//         text2: error.response?.data?.errorMessage || 'Failed to add sale',
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const renderInput = (label, value, setValue, placeholder, keyboardType = 'default', error) => (
//     <View style={styles.inputContainer}>
//       <Text style={styles.label}>{label}</Text>
//       <TextInput
//         style={[styles.input, error && styles.inputError]}
//         value={value}
//         onChangeText={setValue}
//         placeholder={placeholder}
//         placeholderTextColor="#999"
//         keyboardType={keyboardType}
//       />
//       {error && <Text style={styles.errorText}>{error}</Text>}
//     </View>
//   );

//   const renderPayModeButtons = () => (
//     <View style={styles.payModeContainer}>
//       <Text style={styles.label}>Pay Mode</Text>
//       <View style={styles.payModeButtons}>
//         {payModes.map((mode) => (
//           <TouchableOpacity
//             key={mode}
//             style={[
//               styles.payModeButton,
//               selectedPayMode === mode && styles.payModeButtonSelected,
//             ]}
//             onPress={() => setSelectedPayMode(mode)}
//           >
//             <Text style={[
//               styles.payModeText,
//               selectedPayMode === mode && styles.payModeTextSelected,
//             ]}>
//               {mode}
//             </Text>
//           </TouchableOpacity>
//         ))}
//       </View>
//     </View>
//   );

//   return (
//     <Modal
//       visible={visible}
//       transparent
//       animationType="slide"
//       onRequestClose={onClose}
//     >
//       <View style={styles.modalContainer}>
//         <View style={styles.modalContent}>
//           <View style={styles.header}>
//             <Text style={styles.title}>Add Sale</Text>
//             <TouchableOpacity onPress={onClose}>
//               <Image
//                 source={{ uri: 'close' }}
//                 style={styles.closeIcon}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity>
//           </View>

//           <ScrollView style={styles.formContainer}>
//             {renderInput('Name', name, setName, 'Full Name', 'default', errors.name)}
//             {renderInput('Phone number', phoneNumber, setPhoneNumber, '+91-1234567890', 'phone-pad', errors.phoneNumber)}
//             {renderPayModeButtons()}
//             {renderInput('Aggregate Type', aggregateType, setAggregateType, 'Select type', 'default', errors.aggregateType)}
//             {renderInput('Quantity', quantity, setQuantity, 'Enter quantity', 'numeric', errors.quantity)}
//             {renderInput('Vehicle Number', vehicleNumber, setVehicleNumber, 'TS-20 FW-1111', 'default', errors.vehicleNumber)}
//             {renderInput('Amount', amount, setAmount, 'Enter amount', 'numeric', errors.amount)}

//             <TouchableOpacity 
//               style={[styles.submitButton, loading && styles.submitButtonDisabled]}
//               onPress={handleSubmit}
//               disabled={loading}
//             >
//               {loading ? (
//                 <ActivityIndicator color="#fff" />
//               ) : (
//                 <Text style={styles.submitButtonText}>Submit</Text>
//               )}
//             </TouchableOpacity>
//           </ScrollView>
//         </View>
//       </View>
//     </Modal>
//   );
// };

// const styles = StyleSheet.create({
//   modalContainer: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'flex-end',
//   },
//   modalContent: {
//     backgroundColor: '#fff',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     paddingHorizontal: 16,
//     paddingBottom: 24,
//     maxHeight: '90%',
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingVertical: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E5E5E5',
//   },
//   title: {
//     fontSize: 20,
//     fontWeight: '600',
//     color: '#000',
//   },
//   closeIcon: {
//     width: 24,
//     height: 24,
//     tintColor: '#000',
//   },
//   formContainer: {
//     paddingTop: 16,
    
//   },
//   inputContainer: {
//     marginBottom: 16,
//   },
//   label: {
//     fontSize: 14,
//     color: '#666',
//     marginBottom: 8,
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: '#E5E5E5',
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 16,
//     color: '#000',
//   },
//   inputError: {
//     borderColor: '#FF4444',
//   },
//   errorText: {
//     color: '#FF4444',
//     fontSize: 12,
//     marginTop: 4,
//   },
//   payModeContainer: {
//     marginBottom: 16,
//   },
//   payModeButtons: {
//     flexDirection: 'row',
//     gap: 12,
//   },
//   payModeButton: {
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 20,
//     borderWidth: 1,
//     borderColor: '#298573',
//   },
//   payModeButtonSelected: {
//     backgroundColor: '#298573',
//   },
//   payModeText: {
//     color: '#298573',
//     fontSize: 14,
//     fontWeight: '500',
//   },
//   payModeTextSelected: {
//     color: '#fff',
//   },
//   submitButton: {
//     backgroundColor: '#298573',
//     borderRadius: 8,
//     paddingVertical: 16,
//     alignItems: 'center',
//     marginTop: 10,
//     marginBottom:50
//   },
//   submitButtonDisabled: {
//     backgroundColor: '#A8A8A8',
//   },
//   submitButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: '600',
   
//   },
// });

// export default AddSaleModal;

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import { Dropdown } from 'react-native-element-dropdown';
import { GetBranchesList } from '../Redux/slices/DashboardSlice';
import { handleApiError } from '../ErrorScreens/HandleErrors';
import Toast from 'react-native-toast-message';
import { PostDataRequest } from '../Utils/APIKit';



const AddSaleModal = ({ visible, onClose,onSaleAdded }) => {
  const dispatch = useDispatch();
  const { userDetails, BranchesCount } = useSelector((state) => state.Auth);
  const { branchesList } = useSelector((state) => state.Dash);
  
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [defaultBranchId, setDefaultBranchId] = useState(null);
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [payMode, setPayMode] = useState(null);

  // Aggregate-related state
  const [aggregateTypes, setAggregateTypes] = useState([]);
  const [selectedAggregate, setSelectedAggregate] = useState(null);
  const [loading, setLoading] = useState(false);

  // Quantity and Amount state
  const [quantityValue, setQuantityValue] = useState('');
  const [amount, setAmount] = useState('');
  const [calculatedAmount, setCalculatedAmount] = useState('');
  const [Qty, setQty] = useState(null);
  const [errors, setErrors] = useState({});

  // Constants
  const QUANTITY_LIMITS = {
    TON: { min: 4, max: 45 },
    CFT: { min: 100, max: 1200 },
  };
  const payModes = [
    { label: 'UPI', value: 'UPI' },
    { label: 'POD', value: 'PAYONDELIVERY' },
    { label: 'Credit', value: 'CREDIT' },
  ];


  // Validation functions
  const validatePhoneNumber = (number) => {
    const phoneRegex = /^(\+91)?[6-9]\d{9}$/;
    return phoneRegex.test(number);
  };

  const validateVehicleNumber = (number) => {
    const vehicleRegex = /^[A-Z]{2}\d{2}[A-Z]{1,2}\d{4}$/;
    return vehicleRegex.test(number);
  };

  const validateQuantity = (value, type) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return "Quantity must be a number";

    const limits = QUANTITY_LIMITS[type];
    if (!limits) return "Invalid quantity type";

    if (numValue < limits.min || numValue > limits.max) {
      return `${type} must be between ${limits.min} and ${limits.max}`;
    }

    return null;
  };

  const handleQuantityChange = (text) => {
    const numericValue = text.replace(/[^0-9.]/g, '');
    setQuantityValue(numericValue);

    // Reset amount when quantity changes
    setCalculatedAmount('');
    setAmount('');

    if (errors.quantity) {
      setErrors({ ...errors, quantity: null });
    }

    if (numericValue) {
      const error = validateQuantity(numericValue, Qty);
      if (error) {
        setErrors({ ...errors, quantity: error });
      } else {
        calculateBillAmount(numericValue);
      }
    }
  };

  const validateForm = () => {
    let newErrors = {};
    let isValid = true;

    if (!name.trim()) {
      newErrors.name = "Name is required";
      isValid = false;
    }

    if (!phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
      isValid = false;
    } else if (!validatePhoneNumber(phoneNumber)) {
      newErrors.phoneNumber = "Invalid phone number. Must be 10 digits, optionally prefixed with +91.";
      isValid = false;
    }

    if (!payMode) {
      newErrors.payMode = "Pay mode is required";
      isValid = false;
    }

    if (!selectedAggregate) {
      newErrors.aggregateType = "Aggregate type is required";
      isValid = false;
    }

    if (!quantityValue) {
      newErrors.quantity = "Quantity is required";
      isValid = false;
    } else {
      const quantityError = validateQuantity(quantityValue, Qty);
      if (quantityError) {
        newErrors.quantity = quantityError;
        isValid = false;
      }
    }

    if (!vehicleNumber.trim()) {
      newErrors.vehicleNumber = "Vehicle number is required";
      isValid = false;
    } else if (!validateVehicleNumber(vehicleNumber)) {
      newErrors.vehicleNumber = "Invalid vehicle number format";
      isValid = false;
    }

    if (!amount.trim()) {
      newErrors.amount = "Amount is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

    const fetchAggregateTypes = async (branchId) => {
      if (!branchId) return;
      
      setLoading(true);
      try {
        const response = await PostDataRequest(
          "products/allForProductsScreenByBranch",
          {
            companyId: userDetails?.["custom:companyId"],
            branchId: branchId,
            categoryType: "stoneaggregate"
          },
          'default'
        );
        
        if (response.status === 200) {
          const activeAggregates = response.data
            .filter(item => item.productStatus === "ACTIVE")
            .map(item => ({
              label: item.productName,
              value: item.productMasterId,
              quantityType: item.quantityType // Make sure this property exists in your API response
            }));
          setAggregateTypes(activeAggregates);
        }
      } catch (err) {
       handleApiError(err, 'Error fetching order counts');
        console.error('Error fetching aggregate types:', err);
      } finally {
        setLoading(false);
      }
    };
    const calculateBillAmount = async (qty) => {
      const quantityError = validateQuantity(qty, Qty);
      if (quantityError) {
        setErrors({ ...errors, quantity: quantityError });
        setCalculatedAmount('');
        setAmount('');
        return;
      }
  
      try {
        const response = await PostDataRequest("orders/getBillAmount", {
          productId: selectedAggregate,
          quantityValueDs: parseFloat(qty),
          companyId: userDetails?.["custom:companyId"],
          branchId: isAdmin ? selectedBranch : defaultBranchId,
        }, 'default');
  
        if (response.status === 200) {
          setCalculatedAmount(response.data.billAmount.toString());
          setAmount(response.data.billAmount.toString());
        }
      } catch (err) {
       handleApiError(err, 'Error fetching order counts');
        console.error('Error calculating bill amount:', err);
      }
    };

    const handleSubmit = async () => {
      if (!validateForm()) {
        Alert.alert("Error", "Please fix all errors before submitting");
        return;
      }
  
      setLoading(true);
  
      const body = {
        companyId: userDetails?.["custom:companyId"],
        branchId: isAdmin ? selectedBranch : defaultBranchId,
        customerName: name,
        productId: selectedAggregate,
        quantityValueDs: parseFloat(quantityValue),
        phoneNumber: phoneNumber,
        paymentMode: payMode,
        vehicleNumber: vehicleNumber,
        billAmount: parseFloat(amount),
      };
  
      try {
        const response = await PostDataRequest("orders/create", body, 'default');
        if (response.status === 200) {
           Toast.show({
                    type: 'success',
                    text1: "Success",
                    text2:"Sale added successfully",
                  });
          
          onSaleAdded();
          onClose();
        }
      } catch (err) {
     handleApiError(err, 'Error fetching order counts');
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    const userRole = userDetails?.["custom:role"]?.toLowerCase();
    const companyId = userDetails?.["custom:companyId"];

    if (userRole === "admin") {
      setIsAdmin(true);
      if (BranchesCount?.[0]?.branchesCount > 1) {
        dispatch(GetBranchesList(
          `companybranches/getBranches/${companyId}`,
          null,
          'onboard'
        ));
        setShowDropdown(true);
      } else {
        // Admin with single branch
        const singleBranchId = BranchesCount?.[0]?.branchId;
        const operationalQty = BranchesCount?.[0]?.operationalQty;
        setDefaultBranchId(singleBranchId);
        setSelectedBranch(singleBranchId);
        setQty(operationalQty); // Set the quantity type for single branch
        fetchAggregateTypes(singleBranchId);
      }
    } else if (userRole === "manager") {
      // Manager role
      setIsAdmin(false);
      const managerBranchId = userDetails?.["custom:branchId"];
      const operationalQty = BranchesCount?.[0]?.operationalQty;
      setDefaultBranchId(managerBranchId);
      setQty(operationalQty); // Set the quantity type for single branch
      fetchAggregateTypes(managerBranchId);
    }
  }, [userDetails, BranchesCount]);
 // Transform branches data for dropdown
 const branchesData = branchesList?.map(branch => ({
  label: branch.branchName,
  value: branch.id,
  operationalQty: branch.branchOperationalQty // Make sure this property exists in your API response
})) || [];
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Sale</Text>
            <TouchableOpacity onPress={onClose}>
              <Image
                source={{ uri: 'close' }}
                style={styles.closeIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalBody}>
          {loading && (
              <ActivityIndicator size="large" color="#08776E" style={styles.loader} />
            )}

             {/* Name Input */}
             <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Name</Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="Enter customer name"
                placeholderTextColor="#C0C0C0"
                value={name}
                onChangeText={setName}
              />
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            {/* Phone Number Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput
                style={[styles.input, errors.phoneNumber && styles.inputError]}
                placeholder="Enter phone number"
                placeholderTextColor="#C0C0C0"
                value={phoneNumber}
                onChangeText={(text) => {
                  let formattedNumber = text.replace(/[^\+\d]/g, "");
                  if (formattedNumber.startsWith("+91")) {
                    formattedNumber = "+91" + formattedNumber.substring(3).slice(0, 10);
                  } else {
                    formattedNumber = formattedNumber.slice(0, 10);
                  }
                  setPhoneNumber(formattedNumber);
                }}
                keyboardType="phone-pad"
              />
              {errors.phoneNumber && (
                <Text style={styles.errorText}>{errors.phoneNumber}</Text>
              )}
            </View>


            {/* Payment Mode Dropdown */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Payment Mode</Text>
              <Dropdown
                style={[styles.dropdown, errors.payMode && styles.inputError]}
                data={payModes}
                labelField="label"
                valueField="value"
                placeholder="Select Payment Mode"
                value={payMode}
                onChange={item => setPayMode(item.value)}
              />
              {errors.payMode && (
                <Text style={styles.errorText}>{errors.payMode}</Text>
              )}
            </View>


          {showDropdown && branchesData.length > 0 && (
              <View style={styles.dropdownContainer}>
                <Text style={styles.dropdownLabel}>Select Branch</Text>
                <Dropdown
                  style={styles.dropdown}
                  data={branchesData}
                  labelField="label"
                  valueField="value"
                  placeholder="Select Branch"
                  value={selectedBranch}
                  onChange={item => {
                    setSelectedBranch(item.value);
                    setSelectedAggregate(null);
                    setQuantityValue('');
                    setAmount('');
                    setCalculatedAmount('');
                    const selectedBranchData = branchesData.find(
                      branch => branch.value === item.value
                    );
                    if (selectedBranchData) {
                      setQty(selectedBranchData.operationalQty);
                    }
                    fetchAggregateTypes(item.value);
                  }}
                />
              </View>
            )}
             {/* Aggregates Dropdown */}
             {(selectedBranch || defaultBranchId) && (
              <View style={styles.dropdownContainer}>
                <Text style={styles.dropdownLabel}>Select Aggregate Type</Text>
                <Dropdown
                  style={styles.dropdown}
                  data={aggregateTypes}
                  labelField="label"
                  valueField="value"
                  placeholder="Select Aggregate Type"
                  value={selectedAggregate}
                  onChange={item => {
                    setSelectedAggregate(item.value);
                    setQuantityValue('');
                    setAmount('');
                    const selectedType = aggregateTypes.find(type => type.value === item.value);
                    if (selectedType?.quantityType) {
                      setQty(selectedType.quantityType);
                    }
                  }}
                  disabled={loading}
                />
              </View>
            )}

            {/* Quantity Input */}
            {selectedAggregate && Qty && (
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Quantity ({Qty})</Text>
                <TextInput
                  style={[styles.input, errors.quantity && styles.inputError]}
                  placeholder={`Enter quantity in ${Qty} (${QUANTITY_LIMITS[Qty]?.min || 0}-${QUANTITY_LIMITS[Qty]?.max || 0})`}
                  value={quantityValue}
                  onChangeText={handleQuantityChange}
                  keyboardType="numeric"
                  placeholderTextColor="#C0C0C0"
                />
                {errors.quantity && (
                  <Text style={styles.errorText}>{errors.quantity}</Text>
                )}
              </View>
            )}

            {/* Vehicle Number Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Vehicle Number</Text>
              <TextInput
                style={[styles.input, errors.vehicleNumber && styles.inputError]}
                placeholder="Vehicle Number (Format: AB12CD3456 or AB12C3456)"
                placeholderTextColor="#C0C0C0"
                value={vehicleNumber}
                onChangeText={(text) => {
                  const upperText = text.toUpperCase();
                  setVehicleNumber(upperText);
                  
                  if (upperText === '') {
                    setErrors({ ...errors, vehicleNumber: null });
                  } else if (!validateVehicleNumber(upperText)) {
                    setErrors({
                      ...errors,
                      vehicleNumber: 'Invalid format! Use AB12CD3456 or AB12C3456.'
                    });
                  } else {
                    setErrors({ ...errors, vehicleNumber: null });
                  }
                }}
                maxLength={10}
                autoCapitalize="characters"
              />
              {errors.vehicleNumber && (
                <Text style={styles.errorText}>{errors.vehicleNumber}</Text>
              )}
            </View>


            {/* Amount Field */}
            {calculatedAmount && (
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Bill Amount</Text>
                <TextInput
                  style={styles.input}
                  value={amount}
                  onChangeText={(text) => {
                    const numericValue = text.replace(/[^0-9.]/g, '');
                    setAmount(numericValue);
                  }}
                  keyboardType="numeric"
                  placeholderTextColor="#C0C0C0"
                  editable={true}
                />
                {calculatedAmount !== amount && (
                  <Text style={styles.calculatedAmountText}>
                    Calculated amount: {calculatedAmount}
                  </Text>
                )}
              </View>
            )}
                {/* Submit Button */}
                <TouchableOpacity
              style={[styles.submitButton, loading && styles.disabledButton]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.submitButtonText}>Submit</Text>
              )}
            </TouchableOpacity>
            </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '76%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  closeIcon: {
    width: 24,
    height: 24,
    tintColor: '#000',
  },
  modalBody: {
    flex: 1,
    padding: 16,
  },
  dropdownContainer: {
    marginBottom: 16,
  },
  dropdownLabel: {
    fontSize: 14,
    marginBottom: 8,
    color: '#4E4B66',
    fontWeight: '500',
  },
  dropdown: {
    height: 50,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#4E4B6659',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 8,
    color: '#4E4B66',
    fontWeight: '500',
  },
  input: {
    height: 50,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#4E4B6659',
    color: '#000',
  },
  inputError: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 4,
  },
  calculatedAmountText: {
    color: '#298573',
    fontSize: 14,
    marginTop: 4,
    fontStyle: 'italic',
  },
  loader: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -25 }, { translateY: -25 }],
  },
  submitButton: {
    backgroundColor: '#298573',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  }
});

export default AddSaleModal;