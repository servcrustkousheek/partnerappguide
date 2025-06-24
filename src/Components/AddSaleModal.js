// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Modal,
//   TouchableOpacity,
//   Image,
//   ActivityIndicator,
//   ScrollView,
//   Alert,
//   TextInput,
// } from 'react-native';
// import { useDispatch, useSelector } from 'react-redux';

// import { Dropdown } from 'react-native-element-dropdown';
// import { GetBranchesList } from '../Redux/slices/DashboardSlice';
// import { handleApiError } from '../ErrorScreens/HandleErrors';
// import Toast from 'react-native-toast-message';
// import { PostDataRequest } from '../Utils/APIKit';



// const AddSaleModal = ({ visible, onClose, onSaleAdded }) => {
//   const dispatch = useDispatch();
//   const { userDetails, BranchesCount } = useSelector((state) => state.Auth);
//   const { branchesList } = useSelector((state) => state.Dash);
  
//   const [selectedBranch, setSelectedBranch] = useState(null);
//   const [showDropdown, setShowDropdown] = useState(false);
//   const [isAdmin, setIsAdmin] = useState(false);
//   const [defaultBranchId, setDefaultBranchId] = useState(null);
//   const [name, setName] = useState('');
//   const [phoneNumber, setPhoneNumber] = useState('');
//   const [vehicleNumber, setVehicleNumber] = useState('');
//   const [payMode, setPayMode] = useState(null);

//   // Aggregate-related state
//   const [aggregateTypes, setAggregateTypes] = useState([]);
//   const [selectedAggregate, setSelectedAggregate] = useState(null);
//   const [loading, setLoading] = useState(false);

//   // Quantity and Amount state
//   const [quantityValue, setQuantityValue] = useState('');
//   const [amount, setAmount] = useState('');
//   const [calculatedAmount, setCalculatedAmount] = useState('');
//   const [Qty, setQty] = useState(null);
//   const [errors, setErrors] = useState({});

//   // Constants
//   const QUANTITY_LIMITS = {
//     TON: { min: 4, max: 45 },
//     CFT: { min: 100, max: 1200 },
//   };
//   const payModes = [
//     { label: 'UPI', value: 'UPI' },
//     { label: 'POD', value: 'PAYONDELIVERY' },
//     { label: 'Credit', value: 'CREDIT' },
//   ];

//   // Clear all form fields
//   const clearFormFields = () => {
//     setName('');
//     setPhoneNumber('');
//     setVehicleNumber('');
//     setPayMode(null);
//     setSelectedAggregate(null);
//     setQuantityValue('');
//     setAmount('');
//     setCalculatedAmount('');
//     setErrors({});
    
//     // Reset branch selection only if user is admin with multiple branches
//     if (isAdmin && BranchesCount?.[0]?.branchesCount > 1) {
//       setSelectedBranch(null);
//     }
//   };

//   // Modified onClose handler that clears fields
//   const handleClose = () => {
//     clearFormFields();
//     onClose();
//   };

//   // Validation functions
//   const validatePhoneNumber = (number) => {
//     const phoneRegex = /^(\+91)?[6-9]\d{9}$/;
//     return phoneRegex.test(number);
//   };

//   const validateVehicleNumber = (number) => {
//     const vehicleRegex = /^[A-Z]{2}\d{2}[A-Z]{1,2}\d{4}$/;
//     return vehicleRegex.test(number);
//   };

//   const validateQuantity = (value, type) => {
//     const numValue = parseFloat(value);
//     if (isNaN(numValue)) return "Quantity must be a number";

//     const limits = QUANTITY_LIMITS[type];
//     if (!limits) return "Invalid quantity type";

//     if (numValue < limits.min || numValue > limits.max) {
//       return `${type} must be between ${limits.min} and ${limits.max}`;
//     }

//     return null;
//   };

//   const handleQuantityChange = (text) => {
//     const numericValue = text.replace(/[^0-9.]/g, '');
//     setQuantityValue(numericValue);

//     // Reset amount when quantity changes
//     setCalculatedAmount('');
//     setAmount('');

//     if (errors.quantity) {
//       setErrors({ ...errors, quantity: null });
//     }

//     if (numericValue) {
//       const error = validateQuantity(numericValue, Qty);
//       if (error) {
//         setErrors({ ...errors, quantity: error });
//       } else {
//         calculateBillAmount(numericValue);
//       }
//     }
//   };

//   const validateForm = () => {
//     let newErrors = {};
//     let isValid = true;

//     if (!name.trim()) {
//       newErrors.name = "Name is required";
//       isValid = false;
//     } else if (!/^[a-zA-Z\s]+$/.test(name)) {
//       newErrors.name = "Name should contain only letters and spaces";
//       isValid = false;
//     }

//     if (!phoneNumber.trim()) {
//       newErrors.phoneNumber = "Phone number is required";
//       isValid = false;
//     } else if (!validatePhoneNumber(phoneNumber)) {
//       newErrors.phoneNumber = "Invalid phone number. Must be 10 digits, optionally prefixed with +91.";
//       isValid = false;
//     }

//     if (!payMode) {
//       newErrors.payMode = "Pay mode is required";
//       isValid = false;
//     }

//     if (!selectedAggregate) {
//       newErrors.aggregateType = "Aggregate type is required";
//       isValid = false;
//     }

//     if (!quantityValue) {
//       newErrors.quantity = "Quantity is required";
//       isValid = false;
//     } else {
//       const quantityError = validateQuantity(quantityValue, Qty);
//       if (quantityError) {
//         newErrors.quantity = quantityError;
//         isValid = false;
//       }
//     }

//     if (!vehicleNumber.trim()) {
//       newErrors.vehicleNumber = "Vehicle number is required";
//       isValid = false;
//     } else if (!validateVehicleNumber(vehicleNumber)) {
//       newErrors.vehicleNumber = "Invalid vehicle number format";
//       isValid = false;
//     }

//     if (!amount.trim()) {
//       newErrors.amount = "Amount is required";
//       isValid = false;
//     }

//     setErrors(newErrors);
//     return isValid;
//   };

//   const fetchAggregateTypes = async (branchId) => {
//     if (!branchId) return;
    
//     setLoading(true);
//     try {
//       const response = await PostDataRequest(
//         "products/allForProductsScreenByBranch",
//         {
//           companyId: userDetails?.["custom:companyId"],
//           branchId: branchId,
//           categoryType: "stoneaggregate"
//         },
//         'default'
//       );
      
//       if (response.status === 200) {
//         const activeAggregates = response.data
//           .filter(item => item.productStatus === "ACTIVE")
//           .map(item => ({
//             label: item.productName,
//             value: item.productMasterId,
//             quantityType: item.quantityType // Make sure this property exists in your API response
//           }));
//         setAggregateTypes(activeAggregates);
//       }
//     } catch (err) {
//       handleApiError(err, 'Error fetching order counts');
//       console.error('Error fetching aggregate types:', err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const calculateBillAmount = async (qty) => {
//     const quantityError = validateQuantity(qty, Qty);
//     if (quantityError) {
//       setErrors({ ...errors, quantity: quantityError });
//       setCalculatedAmount('');
//       setAmount('');
//       return;
//     }

//     try {
//       const response = await PostDataRequest("orders/getBillAmount", {
//         productId: selectedAggregate,
//         quantityValueDs: parseFloat(qty),
//         companyId: userDetails?.["custom:companyId"],
//         branchId: isAdmin ? selectedBranch : defaultBranchId,
//       }, 'default');

//       if (response.status === 200) {
//         setCalculatedAmount(response.data.billAmount.toString());
//         setAmount(response.data.billAmount.toString());
//       }
//     } catch (err) {
//       handleApiError(err, 'Error fetching order counts');
//       console.error('Error calculating bill amount:', err);
//     }
//   };

//   const handleSubmit = async () => {
//     if (!validateForm()) {
//       Alert.alert("Error", "Please fix all errors before submitting");
//       return;
//     }

//     setLoading(true);

//     const body = {
//       companyId: userDetails?.["custom:companyId"],
//       branchId: isAdmin ? selectedBranch : defaultBranchId,
//       customerName: name,
//       productId: selectedAggregate,
//       quantityValueDs: parseFloat(quantityValue),
//       phoneNumber: phoneNumber,
//       paymentMode: payMode,
//       vehicleNumber: vehicleNumber,
//       billAmount: parseFloat(amount),
//     };

//     try {
//       const response = await PostDataRequest("orders/create", body, 'default');
//       if (response.status === 200) {
//         Toast.show({
//           type: 'success',
//           text1: "Success",
//           text2: "Sale added successfully",
//         });
        
//         onSaleAdded();
//         handleClose(); // Use handleClose instead of onClose to clear fields
//       }
//     } catch (err) {
//       handleApiError(err, 'Error fetching order counts');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (visible) {
//       const userRole = userDetails?.["custom:role"]?.toLowerCase();
//       const companyId = userDetails?.["custom:companyId"];

//       if (userRole === "admin") {
//         setIsAdmin(true);
//         if (BranchesCount?.[0]?.branchesCount > 1) {
//           dispatch(GetBranchesList(
//             `companybranches/getBranches/${companyId}`,
//             null,
//             'onboard'
//           ));
//           setShowDropdown(true);
//         } else {
//           // Admin with single branch
//           const singleBranchId = BranchesCount?.[0]?.branchId;
//           const operationalQty = BranchesCount?.[0]?.operationalQty;
//           setDefaultBranchId(singleBranchId);
//           setSelectedBranch(singleBranchId);
//           setQty(operationalQty); // Set the quantity type for single branch
//           fetchAggregateTypes(singleBranchId);
//         }
//       } else if (userRole === "manager") {
//         // Manager role
//         setIsAdmin(false);
//         const managerBranchId = userDetails?.["custom:branchId"];
//         const operationalQty = BranchesCount?.[0]?.operationalQty;
//         setDefaultBranchId(managerBranchId);
//         setQty(operationalQty); // Set the quantity type for single branch
//         fetchAggregateTypes(managerBranchId);
//       }
//     }
//   }, [userDetails, BranchesCount, visible]); // Added visible as dependency

//   // Transform branches data for dropdown
//   const branchesData = branchesList?.map(branch => ({
//     label: branch.branchName,
//     value: branch.id,
//     operationalQty: branch.branchOperationalQty // Make sure this property exists in your API response
//   })) || [];

//   return (
//     <Modal
//       visible={visible}
//       transparent={true}
//       animationType="slide"
//       onRequestClose={handleClose} // Use handleClose instead of onClose
//     >
//       <View style={styles.modalOverlay}>
//         <View style={styles.modalContent}>
//           <View style={styles.modalHeader}>
//             <Text style={styles.modalTitle}>Add Sale</Text>
//             {/* <TouchableOpacity onPress={handleClose}> 
//               <Image
//                 source={{ uri: 'close' }}
//                 style={styles.closeIcon}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity> */}
//             <TouchableOpacity onPress={handleClose}>
//   <Text style={styles.closeButtonText}>✕</Text>
// </TouchableOpacity>
//           </View>
          
//           <ScrollView style={styles.modalBody}
//             contentContainerStyle={styles.scrollContentContainer}
//             showsVerticalScrollIndicator={true}
//             >
//             {loading && (
//               <ActivityIndicator size="large" color="#08776E" style={styles.loader} />
//             )}

//             {/* Name Input */}
//             <View style={styles.inputContainer}>
//               <Text style={styles.inputLabel}>Name</Text>
//               <TextInput
//                 style={[styles.input, errors.name && styles.inputError]}
//                 placeholder="Enter customer name"
//                 placeholderTextColor="#C0C0C0"
//                 value={name}
//                 onChangeText={(text) => {
//                   // Only allow letters and spaces
//                   const formattedName = text.replace(/[^a-zA-Z\s]/g, '');
//                   setName(formattedName);
                  
//                   if (formattedName === '') {
//                     setErrors({ ...errors, name: null });
//                   } else if (!/^[a-zA-Z\s]+$/.test(formattedName)) {
//                     setErrors({
//                       ...errors,
//                       name: 'Name should contain only letters and spaces'
//                     });
//                   } else {
//                     setErrors({ ...errors, name: null });
//                   }
//                 }}
//               />
//               {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
//             </View>

//             {/* Phone Number Input */}
//             <View style={styles.inputContainer}>
//               <Text style={styles.inputLabel}>Phone Number</Text>
//               <TextInput
//                 style={[styles.input, errors.phoneNumber && styles.inputError]}
//                 placeholder="Enter phone number"
//                 placeholderTextColor="#C0C0C0"
//                 value={phoneNumber}
//                 onChangeText={(text) => {
//                   let formattedNumber = text.replace(/[^\+\d]/g, "");
//                   if (formattedNumber.startsWith("+91")) {
//                     formattedNumber = "+91" + formattedNumber.substring(3).slice(0, 10);
//                   } else {
//                     formattedNumber = formattedNumber.slice(0, 10);
//                   }
//                   setPhoneNumber(formattedNumber);
//                 }}
//                 keyboardType="phone-pad"
//               />
//               {errors.phoneNumber && (
//                 <Text style={styles.errorText}>{errors.phoneNumber}</Text>
//               )}
//             </View>

//             {/* Payment Mode Dropdown */}
//             <View style={styles.inputContainer}>
//               <Text style={styles.inputLabel}>Payment Mode</Text>
//               <Dropdown
//                 style={[styles.dropdown, errors.payMode && styles.inputError]}
//                 data={payModes}
//                 labelField="label"
//                 valueField="value"
//                 placeholder="Select Payment Mode"
//                 value={payMode}
//                 onChange={item => setPayMode(item.value)}
//               />
//               {errors.payMode && (
//                 <Text style={styles.errorText}>{errors.payMode}</Text>
//               )}
//             </View>

//             {showDropdown && branchesData.length > 0 && (
//               <View style={styles.dropdownContainer}>
//                 <Text style={styles.dropdownLabel}>Select Branch</Text>
//                 <Dropdown
//                   style={styles.dropdown}
//                   data={branchesData}
//                   labelField="label"
//                   valueField="value"
//                   placeholder="Select Branch"
//                   value={selectedBranch}
//                   onChange={item => {
//                     setSelectedBranch(item.value);
//                     setSelectedAggregate(null);
//                     setQuantityValue('');
//                     setAmount('');
//                     setCalculatedAmount('');
//                     const selectedBranchData = branchesData.find(
//                       branch => branch.value === item.value
//                     );
//                     if (selectedBranchData) {
//                       setQty(selectedBranchData.operationalQty);
//                     }
//                     fetchAggregateTypes(item.value);
//                   }}
//                 />
//               </View>
//             )}
            
//             {/* Aggregates Dropdown */}
//             {(selectedBranch || defaultBranchId) && (
//               <View style={styles.dropdownContainer}>
//                 <Text style={styles.dropdownLabel}>Select Aggregate Type</Text>
//                 <Dropdown
//                   style={styles.dropdown}
//                   data={aggregateTypes}
//                   labelField="label"
//                   valueField="value"
//                   placeholder="Select Aggregate Type"
//                   value={selectedAggregate}
//                   onChange={item => {
//                     setSelectedAggregate(item.value);
//                     setQuantityValue('');
//                     setAmount('');
//                     const selectedType = aggregateTypes.find(type => type.value === item.value);
//                     if (selectedType?.quantityType) {
//                       setQty(selectedType.quantityType);
//                     }
//                   }}
//                   disabled={loading}
//                 />
//               </View>
//             )}

//             {/* Quantity Input */}
//             {selectedAggregate && Qty && (
//               <View style={styles.inputContainer}>
//                 <Text style={styles.inputLabel}>Quantity ({Qty})</Text>
//                 <TextInput
//                   style={[styles.input, errors.quantity && styles.inputError]}
//                   placeholder={`Enter quantity in ${Qty} (${QUANTITY_LIMITS[Qty]?.min || 0}-${QUANTITY_LIMITS[Qty]?.max || 0})`}
//                   value={quantityValue}
//                   onChangeText={handleQuantityChange}
//                   keyboardType="numeric"
//                   placeholderTextColor="#C0C0C0"
//                 />
//                 {errors.quantity && (
//                   <Text style={styles.errorText}>{errors.quantity}</Text>
//                 )}
//               </View>
//             )}

//             {/* Vehicle Number Input */}
//             <View style={styles.inputContainer}>
//               <Text style={styles.inputLabel}>Vehicle Number</Text>
//               <TextInput
//                 style={[styles.input, errors.vehicleNumber && styles.inputError]}
//                 placeholder="Vehicle Number (Format: AB12CD3456 or AB12C3456)"
//                 placeholderTextColor="#C0C0C0"
//                 value={vehicleNumber}
//                 onChangeText={(text) => {
//                   const upperText = text.toUpperCase();
//                   setVehicleNumber(upperText);
                  
//                   if (upperText === '') {
//                     setErrors({ ...errors, vehicleNumber: null });
//                   } else if (!validateVehicleNumber(upperText)) {
//                     setErrors({
//                       ...errors,
//                       vehicleNumber: 'Invalid format! Use AB12CD3456 or AB12C3456.'
//                     });
//                   } else {
//                     setErrors({ ...errors, vehicleNumber: null });
//                   }
//                 }}
//                 maxLength={10}
//                 autoCapitalize="characters"
//               />
//               {errors.vehicleNumber && (
//                 <Text style={styles.errorText}>{errors.vehicleNumber}</Text>
//               )}
//             </View>

//             {/* Amount Field */}
//             {calculatedAmount && (
//               <View style={styles.inputContainer}>
//                 <Text style={styles.inputLabel}>Bill Amount</Text>
//                 <TextInput
//                   style={styles.input}
//                   value={amount}
//                   onChangeText={(text) => {
//                     const numericValue = text.replace(/[^0-9.]/g, '');
//                     setAmount(numericValue);
//                   }}
//                   keyboardType="numeric"
//                   placeholderTextColor="#C0C0C0"
//                   editable={true}
//                 />
//                 {calculatedAmount !== amount && (
//                   <Text style={styles.calculatedAmountText}>
//                     Calculated amount: {calculatedAmount}
//                   </Text>
//                 )}
//               </View>
//             )}
            
//             {/* Submit Button */}
//             <TouchableOpacity
//               style={[styles.submitButton, loading && styles.disabledButton]}
//               onPress={handleSubmit}
//               disabled={loading}
//             >
//               {loading ? (
//                 <ActivityIndicator color="white" />
//               ) : (
//                 <Text style={styles.submitButtonText}>Submit</Text>
//               )}
//             </TouchableOpacity>
//               {/* Add padding at the bottom to ensure submit button is visible */}
//               <View style={styles.bottomPadding} />
//           </ScrollView>
//         </View>
//       </View>
//     </Modal>
//   );
// };

// const styles = StyleSheet.create({
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'flex-end',
//   },
//   modalContent: {
//     backgroundColor: '#FFFFFF',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     height: '76%',
//   },
//   closeButtonText: {
//     fontSize: 24,
//     color: '#000',
//     fontWeight: 'bold',
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E5E5E5',
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#000',
//   },
//   closeIcon: {
//     width: 24,
//     height: 24,
//     tintColor: '#000',
//   },
//   modalBody: {
//     flex: 1,
//     padding: 16,
//   },
//   dropdownContainer: {
//     marginBottom: 16,
//   },
//   dropdownLabel: {
//     fontSize: 14,
//     marginBottom: 8,
//     color: '#4E4B66',
//     fontWeight: '500',
//   },
//   dropdown: {
//     height: 50,
//     backgroundColor: 'white',
//     borderRadius: 8,
//     padding: 12,
//     borderWidth: 1.5,
//     borderColor: '#4E4B6659',
//   },
//   inputContainer: {
//     marginBottom: 16,
//   },
//   inputLabel: {
//     fontSize: 14,
//     marginBottom: 8,
//     color: '#4E4B66',
//     fontWeight: '500',
//   },
//   input: {
//     height: 50,
//     backgroundColor: 'white',
//     borderRadius: 8,
//     padding: 12,
//     borderWidth: 1.5,
//     borderColor: '#4E4B6659',
//     color: '#000',
//   },
//   inputError: {
//     borderColor: 'red',
//   },
//   errorText: {
//     color: 'red',
//     fontSize: 12,
//     marginTop: 4,
//   },
//   calculatedAmountText: {
//     color: '#298573',
//     fontSize: 14,
//     marginTop: 4,
//     fontStyle: 'italic',
//   },
//   loader: {
//     position: 'absolute',
//     top: '50%',
//     left: '50%',
//     transform: [{ translateX: -25 }, { translateY: -25 }],
//   },
//   submitButton: {
//     backgroundColor: '#298573',
//     padding: 15,
//     borderRadius: 8,
//     alignItems: 'center',
//     marginTop: 20,
//   },
//   disabledButton: {
//     backgroundColor: '#ccc',
//   },
//   submitButtonText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   modalContent: {
//     backgroundColor: '#FFFFFF',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     height: '80%', // Increased from 76% to 80%
//   },
//   scrollContentContainer: {
//     //padding: 16,
//     paddingBottom: 30, // Extra padding at bottom
//   },
//   bottomPadding: {
//     height: 40, // Extra space at the bottom
//   }
// });

// export default AddSaleModal;
// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Modal,
//   TouchableOpacity,
//   Image,
//   ActivityIndicator,
//   ScrollView,
//   Alert,
//   TextInput,
//   KeyboardAvoidingView,
//   Platform,
//   Keyboard,
// } from 'react-native';
// import { useDispatch, useSelector } from 'react-redux';

// import { Dropdown } from 'react-native-element-dropdown';
// import { GetBranchesList } from '../Redux/slices/DashboardSlice';
// import { handleApiError } from '../ErrorScreens/HandleErrors';
// import Toast from 'react-native-toast-message';
// import { PostDataRequest } from '../Utils/APIKit';

// const AddSaleModal = ({ visible, onClose, onSaleAdded }) => {
//   const dispatch = useDispatch();
//   const { userDetails, BranchesCount } = useSelector((state) => state.Auth);
//   const { branchesList } = useSelector((state) => state.Dash);
  
//   const [selectedBranch, setSelectedBranch] = useState(null);
//   const [showDropdown, setShowDropdown] = useState(false);
//   const [isAdmin, setIsAdmin] = useState(false);
//   const [defaultBranchId, setDefaultBranchId] = useState(null);
//   const [name, setName] = useState('');
//   const [phoneNumber, setPhoneNumber] = useState('');
//   const [vehicleNumber, setVehicleNumber] = useState('');
//   const [payMode, setPayMode] = useState(null);

//   // Aggregate-related state
//   const [aggregateTypes, setAggregateTypes] = useState([]);
//   const [selectedAggregate, setSelectedAggregate] = useState(null);
//   const [loading, setLoading] = useState(false);

//   // Quantity and Amount state
//   const [quantityValue, setQuantityValue] = useState('');
//   const [amount, setAmount] = useState('');
//   const [calculatedAmount, setCalculatedAmount] = useState('');
//   const [Qty, setQty] = useState(null);
//   const [errors, setErrors] = useState({});

//   // Keyboard state
//   const [keyboardHeight, setKeyboardHeight] = useState(0);

//   // Refs for input focus management
//   const nameInputRef = useRef(null);
//   const phoneInputRef = useRef(null);
//   const quantityInputRef = useRef(null);
//   const vehicleInputRef = useRef(null);
//   const amountInputRef = useRef(null);

//   // Constants
//   const QUANTITY_LIMITS = {
//     TON: { min: 4, max: 45 },
//     CFT: { min: 100, max: 1200 },
//   };
//   const payModes = [
//     { label: 'UPI', value: 'UPI' },
//     { label: 'POD', value: 'PAYONDELIVERY' },
//     { label: 'Credit', value: 'CREDIT' },
//   ];

//   // Keyboard event listeners
//   useEffect(() => {
//     const keyboardDidShowListener = Keyboard.addListener(
//       'keyboardDidShow',
//       (e) => setKeyboardHeight(e.endCoordinates.height)
//     );
//     const keyboardDidHideListener = Keyboard.addListener(
//       'keyboardDidHide',
//       () => setKeyboardHeight(0)
//     );

//     return () => {
//       keyboardDidShowListener?.remove();
//       keyboardDidHideListener?.remove();
//     };
//   }, []);

//   // Clear all form fields
//   const clearFormFields = () => {
//     setName('');
//     setPhoneNumber('');
//     setVehicleNumber('');
//     setPayMode(null);
//     setSelectedAggregate(null);
//     setQuantityValue('');
//     setAmount('');
//     setCalculatedAmount('');
//     setErrors({});
    
//     // Reset branch selection only if user is admin with multiple branches
//     if (isAdmin && BranchesCount?.[0]?.branchesCount > 1) {
//       setSelectedBranch(null);
//     }
//   };

//   // Modified onClose handler that clears fields
//   const handleClose = () => {
//     Keyboard.dismiss();
//     clearFormFields();
//     onClose();
//   };

//   // Validation functions
//   const validatePhoneNumber = (number) => {
//     const phoneRegex = /^(\+91)?[6-9]\d{9}$/;
//     return phoneRegex.test(number);
//   };

//   const validateVehicleNumber = (number) => {
//     const vehicleRegex = /^[A-Z]{2}\d{2}[A-Z]{1,2}\d{4}$/;
//     return vehicleRegex.test(number);
//   };

//   const validateQuantity = (value, type) => {
//     const numValue = parseFloat(value);
//     if (isNaN(numValue)) return "Quantity must be a number";

//     const limits = QUANTITY_LIMITS[type];
//     if (!limits) return "Invalid quantity type";

//     if (numValue < limits.min || numValue > limits.max) {
//       return `${type} must be between ${limits.min} and ${limits.max}`;
//     }

//     return null;
//   };

//   const handleQuantityChange = (text) => {
//     const numericValue = text.replace(/[^0-9.]/g, '');
//     setQuantityValue(numericValue);

//     // Reset amount when quantity changes
//     setCalculatedAmount('');
//     setAmount('');

//     if (errors.quantity) {
//       setErrors({ ...errors, quantity: null });
//     }

//     if (numericValue) {
//       const error = validateQuantity(numericValue, Qty);
//       if (error) {
//         setErrors({ ...errors, quantity: error });
//       } else {
//         calculateBillAmount(numericValue);
//       }
//     }
//   };

//   const validateForm = () => {
//     let newErrors = {};
//     let isValid = true;

//     if (!name.trim()) {
//       newErrors.name = "Name is required";
//       isValid = false;
//     } else if (!/^[a-zA-Z\s]+$/.test(name)) {
//       newErrors.name = "Name should contain only letters and spaces";
//       isValid = false;
//     }

//     if (!phoneNumber.trim()) {
//       newErrors.phoneNumber = "Phone number is required";
//       isValid = false;
//     } else if (!validatePhoneNumber(phoneNumber)) {
//       newErrors.phoneNumber = "Invalid phone number. Must be 10 digits, optionally prefixed with +91.";
//       isValid = false;
//     }

//     if (!payMode) {
//       newErrors.payMode = "Pay mode is required";
//       isValid = false;
//     }

//     if (!selectedAggregate) {
//       newErrors.aggregateType = "Aggregate type is required";
//       isValid = false;
//     }

//     if (!quantityValue) {
//       newErrors.quantity = "Quantity is required";
//       isValid = false;
//     } else {
//       const quantityError = validateQuantity(quantityValue, Qty);
//       if (quantityError) {
//         newErrors.quantity = quantityError;
//         isValid = false;
//       }
//     }

//     if (!vehicleNumber.trim()) {
//       newErrors.vehicleNumber = "Vehicle number is required";
//       isValid = false;
//     } else if (!validateVehicleNumber(vehicleNumber)) {
//       newErrors.vehicleNumber = "Invalid vehicle number format";
//       isValid = false;
//     }

//     if (!amount.trim()) {
//       newErrors.amount = "Amount is required";
//       isValid = false;
//     }

//     setErrors(newErrors);
//     return isValid;
//   };

//   const fetchAggregateTypes = async (branchId) => {
//     if (!branchId) return;
    
//     setLoading(true);
//     try {
//       const response = await PostDataRequest(
//         "products/allForProductsScreenByBranch",
//         {
//           companyId: userDetails?.["custom:companyId"],
//           branchId: branchId,
//           categoryType: "stoneaggregate"
//         },
//         'default'
//       );
      
//       if (response.status === 200) {
//         const activeAggregates = response.data
//           .filter(item => item.productStatus === "ACTIVE")
//           .map(item => ({
//             label: item.productName,
//             value: item.productMasterId,
//             quantityType: item.quantityType
//           }));
//         setAggregateTypes(activeAggregates);
//       }
//     } catch (err) {
//       handleApiError(err, 'Error fetching order counts');
//       console.error('Error fetching aggregate types:', err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const calculateBillAmount = async (qty) => {
//     const quantityError = validateQuantity(qty, Qty);
//     if (quantityError) {
//       setErrors({ ...errors, quantity: quantityError });
//       setCalculatedAmount('');
//       setAmount('');
//       return;
//     }

//     try {
//       const response = await PostDataRequest("orders/getBillAmount", {
//         productId: selectedAggregate,
//         quantityValueDs: parseFloat(qty),
//         companyId: userDetails?.["custom:companyId"],
//         branchId: isAdmin ? selectedBranch : defaultBranchId,
//       }, 'default');

//       if (response.status === 200) {
//         setCalculatedAmount(response.data.billAmount.toString());
//         setAmount(response.data.billAmount.toString());
//       }
//     } catch (err) {
//       handleApiError(err, 'Error fetching order counts');
//       console.error('Error calculating bill amount:', err);
//     }
//   };

//   const handleSubmit = async () => {
//     if (!validateForm()) {
//       Alert.alert("Error", "Please fix all errors before submitting");
//       return;
//     }

//     setLoading(true);

//     const body = {
//       companyId: userDetails?.["custom:companyId"],
//       branchId: isAdmin ? selectedBranch : defaultBranchId,
//       customerName: name,
//       productId: selectedAggregate,
//       quantityValueDs: parseFloat(quantityValue),
//       phoneNumber: phoneNumber,
//       paymentMode: payMode,
//       vehicleNumber: vehicleNumber,
//       billAmount: parseFloat(amount),
//     };

//     try {
//       const response = await PostDataRequest("orders/create", body, 'default');
//       if (response.status === 200) {
//         Toast.show({
//           type: 'success',
//           text1: "Success",
//           text2: "Sale added successfully",
//         });
        
//         onSaleAdded();
//         handleClose();
//       }
//     } catch (err) {
//       handleApiError(err, 'Error fetching order counts');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (visible) {
//       const userRole = userDetails?.["custom:role"]?.toLowerCase();
//       const companyId = userDetails?.["custom:companyId"];

//       if (userRole === "admin") {
//         setIsAdmin(true);
//         if (BranchesCount?.[0]?.branchesCount > 1) {
//           dispatch(GetBranchesList(
//             `companybranches/getBranches/${companyId}`,
//             null,
//             'onboard'
//           ));
//           setShowDropdown(true);
//         } else {
//           const singleBranchId = BranchesCount?.[0]?.branchId;
//           const operationalQty = BranchesCount?.[0]?.operationalQty;
//           setDefaultBranchId(singleBranchId);
//           setSelectedBranch(singleBranchId);
//           setQty(operationalQty);
//           fetchAggregateTypes(singleBranchId);
//         }
//       } else if (userRole === "manager") {
//         setIsAdmin(false);
//         const managerBranchId = userDetails?.["custom:branchId"];
//         const operationalQty = BranchesCount?.[0]?.operationalQty;
//         setDefaultBranchId(managerBranchId);
//         setQty(operationalQty);
//         fetchAggregateTypes(managerBranchId);
//       }
//     }
//   }, [userDetails, BranchesCount, visible]);

//   // Transform branches data for dropdown
//   const branchesData = branchesList?.map(branch => ({
//     label: branch.branchName,
//     value: branch.id,
//     operationalQty: branch.branchOperationalQty
//   })) || [];

//   return (
//     <Modal
//       visible={visible}
//       transparent={true}
//       animationType="slide"
//       onRequestClose={handleClose}
//     >
//       <View style={styles.modalOverlay}>
//         <KeyboardAvoidingView
//           style={styles.keyboardAvoidingView}
//           behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//           keyboardVerticalOffset={0}
//         >
//           <View style={[
//             styles.modalContent,
//             Platform.OS === 'ios' && keyboardHeight > 0 && styles.modalContentWithKeyboard
//           ]}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Add Sale</Text>
//               <TouchableOpacity onPress={handleClose}>
//                 <Text style={styles.closeButtonText}>✕</Text>
//               </TouchableOpacity>
//             </View>
            
//             <ScrollView 
//               style={styles.modalBody}
//               contentContainerStyle={[
//                 styles.scrollContentContainer,
//                 keyboardHeight > 0 && styles.scrollContentWithKeyboard
//               ]}
//               showsVerticalScrollIndicator={true}
//               keyboardShouldPersistTaps="handled"
//               keyboardDismissMode="on-drag"
//             >
//               {loading && (
//                 <ActivityIndicator size="large" color="#08776E" style={styles.loader} />
//               )}

//               {/* Name Input */}
//               <View style={styles.inputContainer}>
//                 <Text style={styles.inputLabel}>Name</Text>
//                 <TextInput
//                   ref={nameInputRef}
//                   style={[styles.input, errors.name && styles.inputError]}
//                   placeholder="Enter customer name"
//                   placeholderTextColor="#C0C0C0"
//                   value={name}
//                   onChangeText={(text) => {
//                     const formattedName = text.replace(/[^a-zA-Z\s]/g, '');
//                     setName(formattedName);
                    
//                     if (formattedName === '') {
//                       setErrors({ ...errors, name: null });
//                     } else if (!/^[a-zA-Z\s]+$/.test(formattedName)) {
//                       setErrors({
//                         ...errors,
//                         name: 'Name should contain only letters and spaces'
//                       });
//                     } else {
//                       setErrors({ ...errors, name: null });
//                     }
//                   }}
//                   autoCorrect={false}
//                   autoCapitalize="words"
//                   returnKeyType="next"
//                   blurOnSubmit={false}
//                   onSubmitEditing={() => phoneInputRef.current?.focus()}
//                 />
//                 {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
//               </View>

//               {/* Phone Number Input */}
//               <View style={styles.inputContainer}>
//                 <Text style={styles.inputLabel}>Phone Number</Text>
//                 <TextInput
//                   ref={phoneInputRef}
//                   style={[styles.input, errors.phoneNumber && styles.inputError]}
//                   placeholder="Enter phone number"
//                   placeholderTextColor="#C0C0C0"
//                   value={phoneNumber}
//                   onChangeText={(text) => {
//                     let formattedNumber = text.replace(/[^\+\d]/g, "");
//                     if (formattedNumber.startsWith("+91")) {
//                       formattedNumber = "+91" + formattedNumber.substring(3).slice(0, 10);
//                     } else {
//                       formattedNumber = formattedNumber.slice(0, 10);
//                     }
//                     setPhoneNumber(formattedNumber);
//                   }}
//                   keyboardType="phone-pad"
//                   returnKeyType="next"
//                   autoCorrect={false}
//                   textContentType="telephoneNumber"
//                   blurOnSubmit={false}
//                   onSubmitEditing={() => {
//                     if (quantityInputRef.current && selectedAggregate) {
//                       quantityInputRef.current.focus();
//                     } else if (vehicleInputRef.current) {
//                       vehicleInputRef.current.focus();
//                     }
//                   }}
//                 />
//                 {errors.phoneNumber && (
//                   <Text style={styles.errorText}>{errors.phoneNumber}</Text>
//                 )}
//               </View>

//               {/* Payment Mode Dropdown */}
//               <View style={styles.inputContainer}>
//                 <Text style={styles.inputLabel}>Payment Mode</Text>
//                 <Dropdown
//                   style={[styles.dropdown, errors.payMode && styles.inputError]}
//                   data={payModes}
//                   labelField="label"
//                   valueField="value"
//                   placeholder="Select Payment Mode"
//                   value={payMode}
//                   onChange={item => setPayMode(item.value)}
//                 />
//                 {errors.payMode && (
//                   <Text style={styles.errorText}>{errors.payMode}</Text>
//                 )}
//               </View>

//               {showDropdown && branchesData.length > 0 && (
//                 <View style={styles.dropdownContainer}>
//                   <Text style={styles.dropdownLabel}>Select Branch</Text>
//                   <Dropdown
//                     style={styles.dropdown}
//                     data={branchesData}
//                     labelField="label"
//                     valueField="value"
//                     placeholder="Select Branch"
//                     value={selectedBranch}
//                     onChange={item => {
//                       setSelectedBranch(item.value);
//                       setSelectedAggregate(null);
//                       setQuantityValue('');
//                       setAmount('');
//                       setCalculatedAmount('');
//                       const selectedBranchData = branchesData.find(
//                         branch => branch.value === item.value
//                       );
//                       if (selectedBranchData) {
//                         setQty(selectedBranchData.operationalQty);
//                       }
//                       fetchAggregateTypes(item.value);
//                     }}
//                   />
//                 </View>
//               )}
              
//               {/* Aggregates Dropdown */}
//               {(selectedBranch || defaultBranchId) && (
//                 <View style={styles.dropdownContainer}>
//                   <Text style={styles.dropdownLabel}>Select Aggregate Type</Text>
//                   <Dropdown
//                     style={styles.dropdown}
//                     data={aggregateTypes}
//                     labelField="label"
//                     valueField="value"
//                     placeholder="Select Aggregate Type"
//                     value={selectedAggregate}
//                     onChange={item => {
//                       setSelectedAggregate(item.value);
//                       setQuantityValue('');
//                       setAmount('');
//                       const selectedType = aggregateTypes.find(type => type.value === item.value);
//                       if (selectedType?.quantityType) {
//                         setQty(selectedType.quantityType);
//                       }
//                     }}
//                     disabled={loading}
//                   />
//                 </View>
//               )}

//               {/* Quantity Input */}
//               {selectedAggregate && Qty && (
//                 <View style={styles.inputContainer}>
//                   <Text style={styles.inputLabel}>Quantity ({Qty})</Text>
//                   <TextInput
//                     ref={quantityInputRef}
//                     style={[styles.input, errors.quantity && styles.inputError]}
//                     placeholder={`Enter quantity in ${Qty} (${QUANTITY_LIMITS[Qty]?.min || 0}-${QUANTITY_LIMITS[Qty]?.max || 0})`}
//                     value={quantityValue}
//                     onChangeText={handleQuantityChange}
//                     keyboardType="numeric"
//                     placeholderTextColor="#C0C0C0"
//                     returnKeyType="next"
//                     autoCorrect={false}
//                     blurOnSubmit={false}
//                     onSubmitEditing={() => vehicleInputRef.current?.focus()}
//                   />
//                   {errors.quantity && (
//                     <Text style={styles.errorText}>{errors.quantity}</Text>
//                   )}
//                 </View>
//               )}

//               {/* Vehicle Number Input */}
//               <View style={styles.inputContainer}>
//                 <Text style={styles.inputLabel}>Vehicle Number</Text>
//                 <TextInput
//                   ref={vehicleInputRef}
//                   style={[styles.input, errors.vehicleNumber && styles.inputError]}
//                   placeholder="Vehicle Number (Format: AB12CD3456 or AB12C3456)"
//                   placeholderTextColor="#C0C0C0"
//                   value={vehicleNumber}
//                   onChangeText={(text) => {
//                     const upperText = text.toUpperCase();
//                     setVehicleNumber(upperText);
                    
//                     if (upperText === '') {
//                       setErrors({ ...errors, vehicleNumber: null });
//                     } else if (!validateVehicleNumber(upperText)) {
//                       setErrors({
//                         ...errors,
//                         vehicleNumber: 'Invalid format! Use AB12CD3456 or AB12C3456.'
//                       });
//                     } else {
//                       setErrors({ ...errors, vehicleNumber: null });
//                     }
//                   }}
//                   maxLength={10}
//                   autoCapitalize="characters"
//                   autoCorrect={false}
//                   returnKeyType="next"
//                   blurOnSubmit={false}
//                   onSubmitEditing={() => {
//                     if (amountInputRef.current && calculatedAmount) {
//                       amountInputRef.current.focus();
//                     } else {
//                       Keyboard.dismiss();
//                     }
//                   }}
//                 />
//                 {errors.vehicleNumber && (
//                   <Text style={styles.errorText}>{errors.vehicleNumber}</Text>
//                 )}
//               </View>

//               {/* Amount Field */}
//               {calculatedAmount && (
//                 <View style={styles.inputContainer}>
//                   <Text style={styles.inputLabel}>Bill Amount</Text>
//                   <TextInput
//                     ref={amountInputRef}
//                     style={styles.input}
//                     value={amount}
//                     onChangeText={(text) => {
//                       const numericValue = text.replace(/[^0-9.]/g, '');
//                       setAmount(numericValue);
//                     }}
//                     keyboardType="numeric"
//                     placeholderTextColor="#C0C0C0"
//                     editable={true}
//                     returnKeyType="done"
//                     autoCorrect={false}
//                     blurOnSubmit={true}
//                     onSubmitEditing={() => Keyboard.dismiss()}
//                   />
//                   {calculatedAmount !== amount && (
//                     <Text style={styles.calculatedAmountText}>
//                       Calculated amount: {calculatedAmount}
//                     </Text>
//                   )}
//                 </View>
//               )}
              
//               {/* Submit Button */}
//               <TouchableOpacity
//                 style={[styles.submitButton, loading && styles.disabledButton]}
//                 onPress={handleSubmit}
//                 disabled={loading}
//               >
//                 {loading ? (
//                   <ActivityIndicator color="white" />
//                 ) : (
//                   <Text style={styles.submitButtonText}>Submit</Text>
//                 )}
//               </TouchableOpacity>
              
//               <View style={styles.bottomPadding} />
//             </ScrollView>
//           </View>
//         </KeyboardAvoidingView>
//       </View>
//     </Modal>
//   );
// };

// const styles = StyleSheet.create({
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'flex-end',
//   },
//   keyboardAvoidingView: {
//     flex: 1,
//     justifyContent: 'flex-end',
//   },
//   modalContent: {
//     backgroundColor: '#FFFFFF',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     height:'70%'
//     // maxHeight: '80%',
//     // minHeight: '50%',
//   },
//   modalContentWithKeyboard: {
//     maxHeight: '95%',
//   },
//   closeButtonText: {
//     fontSize: 24,
//     color: '#000',
//     fontWeight: 'bold',
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E5E5E5',
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#000',
//   },
//   closeIcon: {
//     width: 24,
//     height: 24,
//     tintColor: '#000',
//   },
//   modalBody: {
//     flex: 1,
//     padding: 16,
//   },
//   scrollContentContainer: {
//     paddingBottom: 30,
//   },
//   scrollContentWithKeyboard: {
//     paddingBottom: 10,
//   },
//   dropdownContainer: {
//     marginBottom: 16,
//   },
//   dropdownLabel: {
//     fontSize: 14,
//     marginBottom: 8,
//     color: '#4E4B66',
//     fontWeight: '500',
//   },
//   dropdown: {
//     height: 50,
//     backgroundColor: 'white',
//     borderRadius: 8,
//     padding: 12,
//     borderWidth: 1.5,
//     borderColor: '#4E4B6659',
//   },
//   inputContainer: {
//     marginBottom: 16,
//   },
//   inputLabel: {
//     fontSize: 14,
//     marginBottom: 8,
//     color: '#4E4B66',
//     fontWeight: '500',
//   },
//   input: {
//     height: 50,
//     backgroundColor: 'white',
//     borderRadius: 8,
//     padding: 12,
//     borderWidth: 1.5,
//     borderColor: '#4E4B6659',
//     color: '#000',
//   },
//   inputError: {
//     borderColor: 'red',
//   },
//   errorText: {
//     color: 'red',
//     fontSize: 12,
//     marginTop: 4,
//   },
//   calculatedAmountText: {
//     color: '#298573',
//     fontSize: 14,
//     marginTop: 4,
//     fontStyle: 'italic',
//   },
//   loader: {
//     position: 'absolute',
//     top: '50%',
//     left: '50%',
//     transform: [{ translateX: -25 }, { translateY: -25 }],
//   },
//   submitButton: {
//     backgroundColor: '#298573',
//     padding: 15,
//     borderRadius: 8,
//     alignItems: 'center',
//     marginTop: 20,
//   },
//   disabledButton: {
//     backgroundColor: '#ccc',
//   },
//   submitButtonText: {
//     color: 'white',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   bottomPadding: {
//     height: 40,
//   }
// });

// export default AddSaleModal;




import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
  TextInput,
  Image,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Dropdown } from 'react-native-element-dropdown';
import { GetBranchesList } from '../Redux/slices/DashboardSlice';
import { handleApiError } from '../ErrorScreens/HandleErrors';
import Toast from 'react-native-toast-message';
import { PostDataRequest } from '../Utils/APIKit';
 
 
 
const AddSaleModal = ({ visible, onClose, onSaleAdded }) => {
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
 
  // Keyboard state for iOS
  const [keyboardHeight, setKeyboardHeight] = useState(0);
 
  // Refs for input focus management
  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const quantityInputRef = useRef(null);
  const vehicleInputRef = useRef(null);
  const amountInputRef = useRef(null);
 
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
 
  // Keyboard event listeners for iOS
  useEffect(() => {
    if (Platform.OS === 'ios') {
      const keyboardDidShowListener = Keyboard.addListener(
        'keyboardDidShow',
        (e) => setKeyboardHeight(e.endCoordinates.height)
      );
      const keyboardDidHideListener = Keyboard.addListener(
        'keyboardDidHide',
        () => setKeyboardHeight(0)
      );
 
      return () => {
        keyboardDidShowListener?.remove();
        keyboardDidHideListener?.remove();
      };
    }
  }, []);
 
  // Clear all form fields
  const clearFormFields = () => {
    setName('');
    setPhoneNumber('');
    setVehicleNumber('');
    setPayMode(null);
    setSelectedAggregate(null);
    setQuantityValue('');
    setAmount('');
    setCalculatedAmount('');
    setErrors({});
    
    // Reset branch selection only if user is admin with multiple branches
    if (isAdmin && BranchesCount?.[0]?.branchesCount > 1) {
      setSelectedBranch(null);
    }
  };
 
  // Modified onClose handler that clears fields
  const handleClose = () => {
    Keyboard.dismiss();
    clearFormFields();
    onClose();
  };
 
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
    } else if (!/^[a-zA-Z\s]+$/.test(name)) {
      newErrors.name = "Name should contain only letters and spaces";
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
            label: item.productName || 'Unknown Product',
            value: item.productMasterId,
            quantityType: item.quantityType
          }))
          .filter(item => item.label && item.value); // Filter out invalid items
        setAggregateTypes(activeAggregates);
      }
    } catch (err) {
      handleApiError(err, 'Error fetching aggregate types');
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
 
      if (response.status === 200 && response.data?.billAmount) {
        const billAmount = response.data.billAmount.toString();
        setCalculatedAmount(billAmount);
        setAmount(billAmount);
      }
    } catch (err) {
      handleApiError(err, 'Error calculating bill amount');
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
          text2: "Sale added successfully",
        });
        
        onSaleAdded();
        handleClose();
      }
    } catch (err) {
      handleApiError(err, 'Error creating order');
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => {
    if (visible) {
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
          setQty(operationalQty);
          fetchAggregateTypes(singleBranchId);
        }
      } else if (userRole === "manager") {
        // Manager role
        setIsAdmin(false);
        const managerBranchId = userDetails?.["custom:branchId"];
        const operationalQty = BranchesCount?.[0]?.operationalQty;
        setDefaultBranchId(managerBranchId);
        setQty(operationalQty);
        fetchAggregateTypes(managerBranchId);
      }
    }
  }, [userDetails, BranchesCount, visible]);
 
  // Transform branches data for dropdown with safety checks
  const branchesData = branchesList?.map(branch => ({
    label: branch.branchName || 'Unknown Branch',
    value: branch.id,
    operationalQty: branch.branchOperationalQty
  })).filter(branch => branch.label && branch.value) || [];
 
  // Safe error rendering function
  const renderError = (errorKey) => {
    const error = errors[errorKey];
    if (error && typeof error === 'string') {
      return <Text style={styles.errorText}>{error}</Text>;
    }
    return null;
  };
 
  return (
 
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
      {Platform.OS === 'ios' ? (
        <KeyboardAvoidingView
          style={styles.keyboardAvoidingView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          <View style={[
            styles.modalContent,
            Platform.OS === 'ios' && keyboardHeight > 0 && styles.modalContentWithKeyboard
          ]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Sale</Text>
              <TouchableOpacity onPress={handleClose}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView
              style={styles.modalBody}
              contentContainerStyle={[
                styles.scrollContentContainer,
                Platform.OS === 'ios' && keyboardHeight > 0 && styles.scrollContentWithKeyboard
              ]}
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
            >
              {loading && (
                <ActivityIndicator size="large" color="#08776E" style={styles.loader} />
              )}
 
              {/* Name Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  ref={nameInputRef}
                  style={[styles.input, errors.name && styles.inputError]}
                  placeholder="Enter customer name"
                  placeholderTextColor="#C0C0C0"
                  value={name}
                  onChangeText={(text) => {
                    const formattedName = text.replace(/[^a-zA-Z\s]/g, '');
                    setName(formattedName);
                    
                    if (formattedName === '') {
                      setErrors({ ...errors, name: null });
                    } else if (!/^[a-zA-Z\s]+$/.test(formattedName)) {
                      setErrors({
                        ...errors,
                        name: 'Name should contain only letters and spaces'
                      });
                    } else {
                      setErrors({ ...errors, name: null });
                    }
                  }}
                  autoCorrect={false}
                  autoCapitalize="words"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  onSubmitEditing={() => phoneInputRef.current?.focus()}
                />
                {renderError('name')}
              </View>
 
              {/* Phone Number Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput
                  ref={phoneInputRef}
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
                  returnKeyType="next"
                  autoCorrect={false}
                  textContentType="telephoneNumber"
                  blurOnSubmit={false}
                  onSubmitEditing={() => {
                    if (quantityInputRef.current && selectedAggregate) {
                      quantityInputRef.current.focus();
                    } else if (vehicleInputRef.current) {
                      vehicleInputRef.current.focus();
                    }
                  }}
                />
                {renderError('phoneNumber')}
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
                {renderError('payMode')}
              </View>
 
              {/* Branch Dropdown */}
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
                    style={[styles.dropdown, errors.aggregateType && styles.inputError]}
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
                  {renderError('aggregateType')}
                </View>
              )}
 
              {/* Quantity Input */}
              {selectedAggregate && Qty && (
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Quantity ({Qty})</Text>
                  <TextInput
                    ref={quantityInputRef}
                    style={[styles.input, errors.quantity && styles.inputError]}
                    placeholder={`Enter quantity in ${Qty} (${QUANTITY_LIMITS[Qty]?.min || 0}-${QUANTITY_LIMITS[Qty]?.max || 0})`}
                    value={quantityValue}
                    onChangeText={handleQuantityChange}
                    keyboardType="numeric"
                    placeholderTextColor="#C0C0C0"
                    returnKeyType="next"
                    autoCorrect={false}
                    blurOnSubmit={false}
                    onSubmitEditing={() => vehicleInputRef.current?.focus()}
                  />
                  {renderError('quantity')}
                </View>
              )}
 
              {/* Vehicle Number Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Vehicle Number</Text>
                <TextInput
                  ref={vehicleInputRef}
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
                  autoCorrect={false}
                  returnKeyType="next"
                  blurOnSubmit={false}
                  onSubmitEditing={() => {
                    if (amountInputRef.current && calculatedAmount) {
                      amountInputRef.current.focus();
                    } else {
                      Keyboard.dismiss();
                    }
                  }}
                />
                {renderError('vehicleNumber')}
              </View>
 
              {/* Amount Field */}
              {calculatedAmount && (
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Bill Amount</Text>
                  <TextInput
                    ref={amountInputRef}
                    style={styles.input}
                    value={amount}
                    onChangeText={(text) => {
                      const numericValue = text.replace(/[^0-9.]/g, '');
                      setAmount(numericValue);
                    }}
                    keyboardType="numeric"
                    placeholderTextColor="#C0C0C0"
                    editable={true}
                    returnKeyType="done"
                    autoCorrect={false}
                    blurOnSubmit={true}
                    onSubmitEditing={() => Keyboard.dismiss()}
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
              
              <View style={styles.bottomPadding} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      )
      :
      (
        <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Add Sale</Text>
          <TouchableOpacity onPress={handleClose}> {/* Use handleClose instead of onClose */}
            <Image
              source={{ uri: 'close' }}
              style={styles.closeIcon}
              resizeMode="contain"
            />
            
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalBody}
          contentContainerStyle={styles.scrollContentContainer}
          showsVerticalScrollIndicator={true}
          >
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
              onChangeText={(text) => {
                // Only allow letters and spaces
                const formattedName = text.replace(/[^a-zA-Z\s]/g, '');
                setName(formattedName);
                
                if (formattedName === '') {
                  setErrors({ ...errors, name: null });
                } else if (!/^[a-zA-Z\s]+$/.test(formattedName)) {
                  setErrors({
                    ...errors,
                    name: 'Name should contain only letters and spaces'
                  });
                } else {
                  setErrors({ ...errors, name: null });
                }
              }}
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
            {/* Add padding at the bottom to ensure submit button is visible */}
            <View style={styles.bottomPadding} />
        </ScrollView>
      </View>
      )
    }
 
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
  keyboardAvoidingView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: Platform.OS === 'ios' ? '70%' : '80%',
  },
  modalContentWithKeyboard: {
    maxHeight: '95%',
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
  closeButtonText: {
    fontSize: 24,
    color: '#000',
    fontWeight: 'bold',
    width: 24,
    height: 24,
    textAlign: 'center',
  },
  modalBody: {
    flex: 1,
    padding: 16,
  },
  scrollContentContainer: {
    paddingBottom: 30,
  },
  scrollContentWithKeyboard: {
    paddingBottom: 10,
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
  closeIcon: {
    width: 24,
    height: 24,
    tintColor: '#000',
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
  },
  bottomPadding: {
    height: 40,
  }
});
 
export default AddSaleModal;