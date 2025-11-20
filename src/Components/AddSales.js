import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Keyboard,
  SafeAreaView,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {BRANDCOLOR} from '../Utils/Colors';
import {SvgUri} from 'react-native-svg';
//import {SafeAreaView} from 'react-native-safe-area-context';
import {Dropdown} from 'react-native-element-dropdown';
import {useSelector, useDispatch} from 'react-redux';
import {PostDataRequest, GetDataRequest} from '../Utils/APIKit';
import {GetBranchesList} from '../Redux/slices/DashboardSlice';
import Toast from 'react-native-toast-message';
import {handleApiError} from '../ErrorScreens/HandleErrors';
import Loading from './Loading';
import AnimatedModal from './AnimatedModal';
import {EncryptText, Encryptpluse} from '../Utils/EncryptPhone';

const AddSales = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {userDetails, BranchesCount} = useSelector(state => state.Auth);
  const {branchesList} = useSelector(state => state.Dash);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [customerType, setCustomerType] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);

  // Quantity and Amount state
  const [quantityValue, setQuantityValue] = useState('');
  const [amount, setAmount] = useState('');
  const [calculatedAmount, setCalculatedAmount] = useState('');
  const [payMode, setPayMode] = useState(null);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [quantity, setQuantity] = useState('');
  const [quantityType, setQuantityType] = useState(null);
  const [companyName, setCompanyName] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [hasFetched, setHasFetched] = useState(false); // ✅ Prevent multiple fetches for same number
  const [errors, setErrors] = useState({});
  const [gstNumber, setGstNumber] = useState('');
  const [gstError, setGstError] = useState(null);

  // Add this state at the top with your other states
  const [isBranchSelected, setIsBranchSelected] = useState(false);

  // Aggregate-related state
  const [aggregateTypes, setAggregateTypes] = useState([]);
  const [selectedAggregate, setSelectedAggregate] = useState(null);
  const [loading, setLoading] = useState(false);

  const [load, setLoad] = useState(false);

  const [isLoadingCustomer, setIsLoadingCustomer] = useState(false);

  // Show the dropdown for branches
  const [showDropdown, setShowDropdown] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [defaultBranchId, setDefaultBranchId] = useState(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalType, setModalType] = useState('');

  // Keyboard state for iOS
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const userRole = userDetails?.['custom:role']?.toLowerCase();
    const companyId = userDetails?.['custom:companyId'];

    console.log('BranchesCount:', BranchesCount);
    console.log('userDetails:', userDetails);
    console.log('userRole:', userRole);
    console.log('companyId:', companyId);
    console.log('branch length count', BranchesCount?.[0]?.branchesCount);

    if (userRole === 'admin') {
      console.log('Admin role', isAdmin);
      console.log('userRole:', userRole);
      setIsAdmin(true);
      if (BranchesCount?.[0]?.branchesCount > 1) {
        dispatch(
          GetBranchesList(
            `companybranches/getBranches/${companyId}`,
            null,
            'onboard',
          ),
        );
        setShowDropdown(true);
      } else {
        // Admin with single branch
        const singleBranchId = BranchesCount?.[0]?.branchId;
        const operationalQty = BranchesCount?.[0]?.operationalQty;
        console.log('operationalQty:', operationalQty);
        setDefaultBranchId(singleBranchId);
        setSelectedBranch(singleBranchId);
        setQuantityType(operationalQty);
        fetchAggregateTypes(singleBranchId);
      }
    } else if (userRole === 'manager') {
      // Manager role
      setIsAdmin(false);
      console.log('Admin role', isAdmin);
      console.log('userRole:', userRole);
      const managerBranchId = userDetails?.['custom:branchId'];
      const operationalQty = BranchesCount?.[0]?.operationalQty;
      console.log('managerBranchId:', managerBranchId);
      console.log('operationalQty:', operationalQty);
      setDefaultBranchId(managerBranchId);
      setQuantityType(operationalQty);
      fetchAggregateTypes(managerBranchId);

      console.log('quantity type:', quantityType);
    }
  }, [userDetails, BranchesCount]);

  const handleGstNumberChange = text => {
    const pattern = /^[a-zA-Z0-9-_ ]*$/;
    if (pattern.test(text)) {
      setGstNumber(text); // ✅ valid input
      setGstError(null);
    } else {
      setGstError(
        'Only letters, numbers, hyphens, underscores, and spaces are allowed',
      );
    }
  };

  const handleVehicleNumberChange = text => {
    const upperText = text.toUpperCase();
    setVehicleNumber(upperText);

    // ✅ Regex pattern for valid formats: AB12CD3456 or AB12C3456
    const vehiclePattern = /^[A-Z]{2}\d{2}[A-Z]{1,2}\d{4}$/;

    if (upperText === '') {
      setErrors(prev => ({...prev, vehicleNumber: null}));
    } else if (!vehiclePattern.test(upperText)) {
      setErrors(prev => ({
        ...prev,
        vehicleNumber: 'Invalid format! Use AB12CD3456 or AB12C3456.',
      }));
    } else {
      setErrors(prev => ({...prev, vehicleNumber: null}));
      Keyboard.dismiss();
    }
  };

  const validateQuantity = (value, type) => {
    console.log('Selected quantity type in validation:', value, type);
    console.log('type', type);
    console.log('value', value);

    const numValue = parseFloat(value);
    if (isNaN(numValue)) return 'Quantity must be a number';

    if (!type) {
      console.log('⚠️ Quantity type missing during validation');
      return null; // skip validation if type is not yet selected
    }

    const limits = QUANTITY_LIMITS[type?.toUpperCase()];
    console.log('Selected quantity type and limits:', type, limits);

    if (!limits) return 'Invalid quantity type';

    if (numValue < limits.min || numValue > limits.max) {
      return `${type} must be between ${limits.min} and ${limits.max}`;
    }

    console.log('Limit check:', limits);
    return null;
  };

  const handleQuantityChange = text => {
    // Allow only digits and one optional dot
    const pattern = /^\d*\.?\d*$/;
    console.log('handleQuantityChange called with text:', text);
    // If valid input (numbers + one dot)
    if (pattern.test(text)) {
      setQuantity(text); // ✅ directly store the number
      setErrors(prev => ({...prev, quantity: null})); // clear previous errors
    } else {
      // Invalid input
      setErrors(prev => ({
        ...prev,
        quantity: 'Only numbers and a single dot are allowed',
      }));
      return; // stop further execution
    }

    // ✅ Reset amount when quantity changes
    setCalculatedAmount('');
    setAmount('');

    // ✅ Validate limits if needed
    if (text) {
      // 👇 Pass both value and selected quantity type

      console.log('Selected quantity type:', quantityType, text);
      // const error = validateQuantity(text, quantityType); // ✅ fix here

      console.log('text', text);
      console.log('quantityType', quantityType);

      const error = validateQuantity(text, quantityType);

      if (error) {
        setErrors(prev => ({...prev, quantity: error}));
      } else {
        calculateBillAmount(text);
      }
    }
  };

  const handleNameChange = text => {
    const pattern = /^[a-zA-Z ]*$/;
    if (pattern.test(text)) {
      setName(text); // ✅ valid input
      setErrors(prev => ({...prev, name: null})); // ✅ clear error
    } else {
      setErrors(prev => ({
        ...prev,
        name: 'Only letters and spaces are allowed',
      }));
    }
  };

  const handlePhoneNumberTyping = text => {
    const sanitized = text.replace(/[^0-9]/g, '');
    setPhoneNumber(sanitized);

    let errorMessage = null;

    // ✅ Basic validation while typing
    if (sanitized.length > 0 && !/^[6789]/.test(sanitized)) {
      errorMessage = 'Phone number must start with 6, 7, 8, or 9';
    } else if (sanitized.length > 10) {
      errorMessage = 'Phone number cannot exceed 10 digits';
    } else if (sanitized.length === 10) {
      const digitCounts = sanitized.split('').reduce((acc, digit) => {
        acc[digit] = (acc[digit] || 0) + 1;
        return acc;
      }, {});
      if (Object.values(digitCounts).some(count => count > 8)) {
        errorMessage = 'A digit cannot repeat more than 8 times';
      }
    }

    setErrors(prev => ({...prev, phoneNumber: errorMessage}));

    // ✅ Trigger API when valid and 10 digits
    if (!errorMessage && sanitized.length === 10 && !hasFetched) {
      console.log('✅ Triggering fetch for phone number:', sanitized);
      setLoading(true);
      Keyboard.dismiss();
      fetchCustomerByPhoneNumber(sanitized);
      setHasFetched(true);
    }

    // Reset fetch flag if number becomes invalid or shorter
    if (sanitized.length < 10 && hasFetched) {
      setHasFetched(false);
    }
  };

  // ✅ Trigger validation when user leaves the field
  const handlePhoneNumberBlur = () => {
    let errorMessage = null;

    if (!phoneNumber) {
      errorMessage = 'Phone number is required';
    } else if (phoneNumber.length !== 10) {
      errorMessage = 'Phone number must be 10 digits';
    } else if (!/^[6789]\d{9}$/.test(phoneNumber)) {
      errorMessage = 'Must start with 6, 7, 8, or 9';
    }

    setErrors(prev => ({...prev, phoneNumber: errorMessage}));
  };

  const handleCompanyNameChange = text => {
    // 1️⃣ Allow letters, numbers, spaces, -, _, and common punctuation
    const allowedPattern = /^[a-zA-Z0-9\s\-_.,&()]*$/;

    // 2️⃣ Check if text has at least one alphabet (so not just symbols)
    const hasAlphabet = /[a-zA-Z]/.test(text);

    if (allowedPattern.test(text) && hasAlphabet) {
      setCompanyName(text);
      setErrors(prev => ({...prev, companyName: null})); // ✅ clear error
    } else {
      setErrors(prev => ({
        ...prev,
        companyName:
          'Only letters, numbers, "-", "_", and limited symbols are allowed. Must include at least one alphabet.',
      }));
    }
  };

  const categoryData = [
    {label: 'B2B', value: 'b2b'},
    {label: 'B2C', value: 'b2c'},
  ];

  // Constants
  const QUANTITY_LIMITS = {
    TON: {min: 4, max: 45},
    CFT: {min: 100, max: 1200},
  };

  const payModes = [
    {label: 'UPI', value: 'UPI'},
    {label: 'POD', value: 'PAYONDELIVERY'},
    {label: 'Credit', value: 'CREDIT'},
  ];

  const branchesData =
    branchesList
      ?.map(branch => ({
        label: branch.branchName || 'Unknown Branch',
        value: branch.id,
        operationalQty: branch.branchOperationalQty,
      }))
      .filter(branch => branch.label && branch.value) || [];

  const fetchAggregateTypes = async branchId => {
    if (!branchId) return;

    console.log('Fetching aggregate types for branchId:', branchId);

    setLoading(true);
    try {
      const response = await PostDataRequest(
        'products/allActiveProductsScreenForDirectSales',
        {
          companyId: userDetails?.['custom:companyId'],
          branchId: branchId,
          categoryType: 'stoneaggregate',
          customerType: selectedCategory,
        },
        'default',
      );
      console.log(' response in the fetchAggregateTypes', response);
      if (response.status === 200) {
        const activeAggregates = response.data
          .filter(item => item)
          .map(item => ({
            label: item.productName || 'Unknown Product',
            value: item.productMasterId,
            quantityType: item.quantityType,
          }))
          .filter(item => item.label && item.value); // Filter out invalid items
        const act = [];
        setAggregateTypes(activeAggregates);
        // setAggregateTypes(act);
        setIsBranchSelected(true);
        // console.log('to get branch name', response.data[0].branchName);
        // setSelectedBranch(response.data[0].branchName);
        console.log('activeAggregates', activeAggregates);
      }
    } catch (err) {
      handleApiError(err, 'Error fetching aggregate types');
      console.error('Error fetching aggregate types:', err);
      setIsBranchSelected(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerByPhoneNumber = async phoneNum => {
    setIsLoadingCustomer(true);
    try {
      const cleanPhoneNumber = phoneNum.replace('+91', '');
      console.log('cleanPhoneNumber', cleanPhoneNumber);
      const encrypted = EncryptText(cleanPhoneNumber);

      const response = await GetDataRequest(
        `ordersNew/getCustomerDetailsByEncryptedNumber?customerPhoneNumber=${encrypted}`,
        null,
        'default',
      );
      console.log('getCustomerNameByNumber api :', response);
      if (response.status === 200 && response.data?.customerName) {
        if (response.data.customerName === 'NA') {
        } else {
          setName(response.data.customerName);
          setCustomerType('Existing');
          setSelectedCategory(response.data.customerType);
          setGstNumber(response.data.gstIn);
          setCompanyName(response.data.companyName);
        }

        setErrors(prev => ({
          ...prev,
          name: '',
          companyName: '',
          gstNumber: '',
          selectedCategory: '',
        }));
      } else {
        // If no customer found, keep the name field empty for manual entry
        console.log(
          'no response was found but status was 200',
          response.status,
        );
        setCustomerType('New');
        setName('');
        setGstNumber('');
        setCompanyName('');
        setSelectedCategory('');

        setErrors(prev => ({
          ...prev,
          name: '',
          companyName: '',
          gstNumber: '',
          selectedCategory: '',
        }));
      }
    } catch (err) {
      // Don't show error for customer not found - just keep name field empty
      console.log('Customer not found or error fetching customer:', err);
      setName('');
      handleApiError(err, 'Error fetching customer');
    } finally {
      setIsLoadingCustomer(false);
    }
  };

  useEffect(() => {
    if (selectedCategory && selectedBranch) {
      console.log(
        'Triggering fetchAggregateTypes because selectedCategory changed:',
        selectedCategory,
      );
      fetchAggregateTypes(selectedBranch);
    }
  }, [selectedCategory]);

  const validateForm = () => {
    console.log('validation form was triggred');

    console.log({
      name,
      phoneNumber,
      payMode,
      selectedAggregate,
      companyName,
      selectedCategory,
      selectedBranch,
      gstNumber,
      quantity,
      vehicleNumber,
      amount,
    });

    let newErrors = {};
    let isValid = true;

    if (!name.trim()) {
      newErrors.name = 'Name is required';
      isValid = false;
    } else if (!/^[a-zA-Z\s]+$/.test(name)) {
      newErrors.name = 'Name should contain only letters and spaces';
      isValid = false;
    }

    if (!phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
      isValid = false;
    } else if (!phoneNumber) {
      newErrors.phoneNumber =
        'Invalid phone number. Must be 10 digits, optionally prefixed with +91.';
      isValid = false;
    }

    if (!payMode) {
      newErrors.payMode = 'Pay mode is required';
      isValid = false;
    }

    if (!selectedAggregate) {
      newErrors.selectedAggregate = 'Aggregate type is required';
      isValid = false;
    }

    if (!selectedCategory.trim()) {
      newErrors.selectedCategory = 'Category is required'; // ✅ Use same key name
      isValid = false;
    }

    const normalizedCategory = selectedCategory?.toUpperCase?.() || '';

    if (normalizedCategory !== 'B2C') {
      if (!gstNumber?.trim()) {
        newErrors.gstNumber = 'GST Number is required';
        isValid = false;
      }

      if (!companyName?.trim()) {
        newErrors.companyName = 'Company name is required';
        isValid = false;
      }
    }

    if (!quantity) {
      newErrors.quantity = 'Quantity is required';
      isValid = false;
    } else {
      const quantityError = validateQuantity(quantity, quantityType);
      if (quantityError) {
        newErrors.quantity = quantityError;
        isValid = false;
      }
    }

    if (!vehicleNumber.trim()) {
      newErrors.vehicleNumber = 'Vehicle number is required';
      isValid = false;
    } else if (!vehicleNumber) {
      newErrors.vehicleNumber = 'Invalid vehicle number format';
      isValid = false;
    }

    if (!amount.trim()) {
      newErrors.amount = 'Amount is required';
      isValid = false;
    }

    setErrors(newErrors);

    console.log('newErrors', newErrors);
    console.log('errors', isValid);

    return isValid;
  };
  // submit order
  const handleSubmit = async () => {
    setLoading(true);
    setLoad(true);

    const isValid = validateForm(); // get return value

    if (!isValid) {
      Alert.alert('Error', 'Please fix all errors before submitting');
      setLoading(false);
      setLoad(false);
      return;
    }

    console.log('form is valid', isValid);

    try {
      // ✅ Determine category type
      const isB2B = selectedCategory?.toUpperCase() === 'B2B';
      const customerType = isB2B ? 'b2b' : 'b2c';

      // ✅ Build common payload fields
      const body = {
        customerName: name,
        phoneNumber,
        paymentMode: payMode,
        vehicleNumber,
        quantityValueDs: parseFloat(quantity),
        billAmount: parseFloat(amount),
        branchId: isAdmin ? selectedBranch : defaultBranchId,
        companyId: userDetails?.['custom:companyId'],
        productId: selectedAggregate,
        customerType,
      };

      //  Conditionally add B2B fields only if selectedCategory = 'B2B'
      if (isB2B) {
        body.b2bGstIn = gstNumber;
        body.b2bEntityName = companyName;
      }

      console.log('payload:', JSON.stringify(body, null, 2));
      // ✅ Make API call
      const response = await PostDataRequest('orders/create', body, 'default');

      console.log('response create order', response);

      if (response.status === 200) {
        // ✅ Success modal
        setModalTitle('Success');
        setModalMessage('Sale added successfully!');
        setModalType('success');
        setModalOpen(true);

        // Wait 3s before going back
        setTimeout(() => {
          setModalOpen(false);
          navigation.goBack();
        }, 3000);
      } else {
        // ❌ Handle error
        setModalTitle('Error');
        setModalMessage('Something went wrong. Please try again.');
        setModalType('error');
        setModalOpen(true);

        // Auto close after 3s but stay on same page
        setTimeout(() => {
          setModalOpen(false);
          navigation.goBack();
        }, 5000);
      }
    } catch (err) {
      setModalTitle('Error');
      setModalMessage('Error creating order');
      setModalType('error');
      setModalOpen(true);
      setTimeout(() => {
        setModalOpen(false);
        navigation.goBack();
      }, 5000);
    } finally {
      setLoading(false);
      console.log('finally loading state', load);
      setLoad(false);
    }
  };

  const calculateBillAmount = async qty => {
    console.log('calculateBillAmount', qty);
    console.log('quantityType', quantityType);
    const quantityError = validateQuantity(qty, quantityType);
    if (quantityError) {
      setErrors({...errors, quantity: quantityError});
      setCalculatedAmount('');
      setAmount('');
      return;
    }

    try {
      const response = await PostDataRequest(
        'orders/getBillAmount',
        {
          productId: selectedAggregate,
          quantityValueDs: parseFloat(qty),
          companyId: userDetails?.['custom:companyId'],
          branchId: isAdmin ? selectedBranch : defaultBranchId,
          customerType:
            selectedCategory?.toUpperCase() === 'B2B' ? 'b2b' : 'b2c',
        },
        'default',
      );

      console.log('response getBillAmount', response);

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

  return (
    <>
      <StatusBar backgroundColor={BRANDCOLOR} barStyle={'light-content'} />

      {/* ✅ KeyboardAvoidingView added */}
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        // keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 10}
      >
        <SafeAreaView style={{flex: 1}}>
          {/* Headers */}
          <View
            style={{
              backgroundColor: BRANDCOLOR,
              paddingVertical: 5,

              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {/* Back Button */}
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{
                position: 'absolute',
                left: 10,
              }}>
              <SvgUri
                uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/arrowbackwhite.svg"
                height={20}
                width={20}
              />
            </TouchableOpacity>

            {/* Center Title */}
            <Text
              style={{color: 'white', fontSize: 20, fontWeight: '600'}}
              allowFontScaling={false}>
              Add Sales
            </Text>
          </View>
          <ScrollView
            style={styles.container}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingBottom: Platform.OS === 'ios' ? 50 : 50, // ✅ different padding per platform
            }}>
            {/* customer type */}
            <View style={styles.dropdownContainer}>
              <Text style={styles.label} allowFontScaling={false}>
                Select Customer Type
              </Text>
              <View style={styles.buttonContainer}>
                {/* Existing Customer */}
                <TouchableOpacity
                  style={[
                    styles.button,
                    customerType === 'Existing' && styles.selectedButton,
                  ]}
                  onPress={() => setCustomerType('Existing')}>
                  <View style={styles.radioCircle}>
                    {customerType === 'Existing' && (
                      <View style={styles.selectedRb} />
                    )}
                  </View>
                  <Text
                    allowFontScaling={false}
                    style={[
                      styles.buttonText,
                      customerType === 'Existing' && styles.selectedButtonText,
                    ]}>
                    Existing Customer
                  </Text>
                </TouchableOpacity>

                {/* New Customer */}
                <TouchableOpacity
                  style={[
                    styles.button,
                    customerType === 'New' && styles.selectedButton,
                  ]}
                  onPress={() => setCustomerType('New')}>
                  <View style={styles.radioCircle}>
                    {customerType === 'New' && (
                      <View style={styles.selectedRb} />
                    )}
                  </View>
                  <Text
                    allowFontScaling={false}
                    style={[
                      styles.buttonText,
                      customerType === 'New' && styles.selectedButtonText,
                    ]}>
                    New Customer
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* category type */}
            <View style={styles.dropdownContainer}>
              <Text allowFontScaling={false} style={styles.label}>
                Select Category Type
              </Text>
              <Dropdown
                style={[
                  styles.dropdown,
                  {
                    borderColor: '#E5E7EB',
                    backgroundColor: '#F8FAFC',
                    borderWidth: 1,
                  },
                  errors.selectedCategory && styles.inputError,
                ]}
                data={categoryData}
                labelField="label"
                valueField="value"
                placeholder="Select Category Type"
                placeholderStyle={{color: '#9CA3AF'}}
                value={selectedCategory}
                dropdownPosition="bottom"
                onChange={item => {
                  setSelectedCategory(item.value);

                  // ✅ clear error immediately when user selects something
                  if (errors.selectedCategory) {
                    setErrors(prev => ({...prev, selectedCategory: ''}));
                  }
                }}
              />
              {errors.selectedCategory && (
                <Text allowFontScaling={false} style={styles.errorText}>
                  {errors.selectedCategory}
                </Text>
              )}
            </View>

            {/* branch type */}

            {showDropdown && branchesData.length > 0 && (
              <View style={styles.dropdownContainer}>
                <Text allowFontScaling={false} style={styles.dropdownLabel}>
                  Select Branch
                </Text>
                <Dropdown
                  style={[
                    styles.dropdown,
                    {
                      borderColor: '#E5E7EB',
                      backgroundColor: '#F8FAFC',
                      borderWidth: 1,
                    },
                    errors.branch && styles.inputError,
                  ]}
                  data={branchesData}
                  labelField="label"
                  valueField="value"
                  placeholder="Select Branch"
                  value={selectedBranch}
                  onChange={item => {
                    setSelectedBranch(item.value);
                    setSelectedAggregate(null);
                    setQuantity();
                    setAmount('');
                    setCalculatedAmount('');
                    if (errors.branch) {
                      setErrors(prev => ({...prev, branch: null}));
                    }
                    // Clear aggregate error when branch changes
                    setErrors(prev => ({...prev, selectedAggregate: null}));
                    const selectedBranchData = branchesData?.find(
                      branch => branch.value === item.value,
                    );
                    if (selectedBranchData) {
                      setQuantityType(selectedBranchData.operationalQty);
                    }
                    fetchAggregateTypes(item.value);
                  }}
                />
                {errors.branch && (
                  <Text allowFontScaling={false} style={styles.errorText}>
                    {errors.branch}
                  </Text>
                )}
              </View>
            )}

            {/* Phone Number */}
            <View style={styles.inputContainer}>
              <Text allowFontScaling={false} style={styles.inputLabel}>
                Phone Number
              </Text>
              <View>
                <TextInput
                  style={[
                    styles.input,
                    errors.phoneNumber && styles.inputError,
                  ]}
                  placeholder="Enter phone number"
                  placeholderTextColor="#C0C0C0"
                  keyboardType="phone-pad"
                  value={phoneNumber}
                  maxLength={10}
                  onChangeText={handlePhoneNumberTyping} // validate while typing
                  onBlur={() => handlePhoneNumberBlur(phoneNumber)} // validate full on blur
                />
                {errors.phoneNumber && (
                  <Text allowFontScaling={false} style={styles.errorText}>
                    {errors.phoneNumber}
                  </Text>
                )}

                {isLoadingCustomer && (
                  <View style={styles.loaderOverlay}>
                    <ActivityIndicator size="small" color="#08776E" />
                  </View>
                )}
              </View>
            </View>

            {/* Name Input */}
            <View style={styles.inputContainer}>
              <Text allowFontScaling={false} style={styles.inputLabel}>
                Name
              </Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="Enter customer name"
                placeholderTextColor="#C0C0C0"
                value={name}
                onChangeText={handleNameChange}
              />
              {errors.name && (
                <Text allowFontScaling={false} style={styles.errorText}>
                  {errors.name}
                </Text>
              )}
            </View>

            {selectedCategory.toUpperCase() === 'B2B' && (
              <>
                {/* Company Name */}
                <View style={styles.inputContainer}>
                  <Text allowFontScaling={false} style={styles.inputLabel}>
                    CompanyName
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      errors.companyName && styles.inputError,
                    ]}
                    placeholder="Enter Company name"
                    placeholderTextColor="#C0C0C0"
                    value={companyName}
                    onChangeText={handleCompanyNameChange}
                  />
                  {errors.companyName && (
                    <Text allowFontScaling={false} style={styles.errorText}>
                      {errors.companyName}
                    </Text>
                  )}
                </View>
                {/* GST Number */}
                <View style={styles.inputContainer}>
                  <Text allowFontScaling={false} style={styles.inputLabel}>
                    GST Number
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      errors.gstNumber && styles.inputError,
                    ]}
                    placeholder="Enter GST number"
                    placeholderTextColor="#C0C0C0"
                    value={gstNumber}
                    onChangeText={handleGstNumberChange} // 👈 cleaner now
                  />
                  {errors.gstNumber && (
                    <Text allowFontScaling={false} style={styles.errorText}>
                      {errors.gstNumber}
                    </Text>
                  )}
                </View>
              </>
            )}

            {/* Payment Mode Dropdown */}
            <View style={styles.dropdownContainer}>
              <Text allowFontScaling={false} style={styles.inputLabel}>
                Payment Mode
              </Text>
              <Dropdown
                style={[styles.dropdown, errors.payMode && styles.inputError]}
                data={payModes}
                labelField="label"
                valueField="value"
                placeholder="Select Payment Mode"
                placeholderStyle={{color: '#C0C0C0'}}
                value={payMode}
                onChange={item => {
                  setPayMode(item.value);
                  if (errors.payMode) {
                    setErrors(prev => ({...prev, payMode: null}));
                  }
                }}
              />
              {errors.payMode && (
                <Text allowFontScaling={false} style={styles.errorText}>
                  {errors.payMode}
                </Text>
              )}
            </View>

            {/* Aggregate Type Dropdown */}
            <View style={styles.dropdownContainer}>
              <Text allowFontScaling={false} style={styles.inputLabel}>
                Select Aggregate Type
              </Text>

              <Dropdown
                style={[
                  styles.dropdown,
                  errors.selectedAggregate && styles.inputError,
                ]}
                data={aggregateTypes}
                labelField="label"
                valueField="value"
                placeholder={
                  !isBranchSelected
                    ? 'Select branch first'
                    : aggregateTypes.length === 0
                    ? 'No products were found'
                    : 'Select Aggregate Type'
                }
                placeholderStyle={{
                  color:
                    !isBranchSelected || aggregateTypes.length === 0
                      ? '#A0A0A0'
                      : '#C0C0C0',
                }}
                value={selectedAggregate}
                onChange={item => {
                  setSelectedAggregate(item.value);
                  setErrors(prev => ({...prev, selectedAggregate: null}));
                }}
                disable={!isBranchSelected || aggregateTypes.length === 0}
              />

              {/* Only show error if branch was selected */}
              {errors.selectedAggregate && isBranchSelected && (
                <Text allowFontScaling={false} style={styles.errorText}>
                  {errors.selectedAggregate}
                </Text>
              )}
            </View>

            {/* Quantity Input */}

            <View style={styles.inputContainer}>
              <Text allowFontScaling={false} style={styles.inputLabel}>
                Quantity({quantityType ? quantityType.toUpperCase() : '-'})
              </Text>

              <TextInput
                style={[
                  styles.input,
                  (errors.quantity || errors.selectedAggregate) &&
                    styles.inputError, // Show error border for both
                ]}
                placeholder={
                  quantityType
                    ? `Enter quantity in ${quantityType.toUpperCase()} (${
                        QUANTITY_LIMITS[quantityType?.toUpperCase()]?.min || 0
                      }-${
                        QUANTITY_LIMITS[quantityType?.toUpperCase()]?.max || 0
                      })`
                    : 'Enter quantity'
                }
                placeholderTextColor="#C0C0C0"
                keyboardType="numeric"
                value={quantity}
                onChangeText={text => {
                  // Check if aggregate is selected
                  if (!selectedAggregate) {
                    setErrors(prev => ({
                      ...prev,
                      selectedAggregate: 'Please select aggregate type first',
                    }));
                  }

                  // Always validate quantity regardless of aggregate selection
                  handleQuantityChange(text);
                }}
                onFocus={() => {
                  if (!selectedAggregate) {
                    setErrors(prev => ({
                      ...prev,
                      selectedAggregate: 'Please select aggregate type first',
                    }));
                  }
                }}
              />

              {/* Show aggregate error first */}
              {errors.selectedAggregate && (
                <Text allowFontScaling={false} style={styles.errorText}>
                  {errors.selectedAggregate}
                </Text>
              )}

              {/* Show quantity error second */}
              {errors.quantity && (
                <Text allowFontScaling={false} style={styles.errorText}>
                  {errors.quantity}
                </Text>
              )}
            </View>
            {/* Vehicle Number Input */}
            <View style={styles.inputContainer}>
              <Text allowFontScaling={false} style={styles.inputLabel}>
                Vehicle Number
              </Text>
              <TextInput
                style={[
                  styles.input,
                  errors.vehicleNumber && styles.inputError,
                ]}
                placeholder="Format: AB12CD3456 or AB12C3456"
                placeholderTextColor="#C0C0C0"
                value={vehicleNumber}
                onChangeText={handleVehicleNumberChange}
                maxLength={10}
                autoCapitalize="characters"
              />
              {errors.vehicleNumber && (
                <Text allowFontScaling={false} style={styles.errorText}>
                  {errors.vehicleNumber}
                </Text>
              )}
            </View>

            {/* Bill Amount Input */}

            <View style={styles.inputContainer}>
              <Text allowFontScaling={false} style={styles.inputLabel}>
                Bill Amount
              </Text>
              {/* <TextInput
                style={styles.input}
                value={amount}
                onChangeText={text => {
                  const numericValue = text.replace(/[^0-9.]/g, '');
                  setAmount(numericValue);
                }}
                keyboardType="numeric"
                placeholderTextColor="#C0C0C0"
                editable={true}
              /> */}
              <TextInput
                style={styles.input}
                value={amount}
                onChangeText={text => {
                  // Remove non-numeric except dot
                  let clean = text.replace(/[^0-9.]/g, '');

                  // Allow only one dot
                  clean = clean.replace(/(\..*?)\..*/g, '$1');

                  // Limit to two decimals
                  clean = clean.replace(/^(\d+)\.(\d{0,2}).*$/, '$1.$2');

                  // Prevent leading zeros like "00", "01", etc (but allow "0." while typing)
                  if (/^0\d/.test(clean)) {
                    clean = clean.replace(/^0+/, '');
                  }

                  // Disallow "0", "0.", "0.0", "0.00"
                  if (
                    /^0$/.test(clean) ||
                    /^0\.$/.test(clean) ||
                    /^0\.\d{0,2}$/.test(clean)
                  ) {
                    clean = '';
                  }

                  setAmount(clean);
                }}
                keyboardType="numeric"
                placeholderTextColor="#C0C0C0"
                editable={true}
              />

              {calculatedAmount !== amount && (
                <Text
                  allowFontScaling={false}
                  style={styles.calculatedAmountText}>
                  Calculated amount: {calculatedAmount}
                </Text>
              )}
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, load && {opacity: 0.6}]}
              onPress={handleSubmit}
              disabled={load}>
              {load ? (
                <ActivityIndicator size="small" color="#25786D" />
              ) : (
                <Text allowFontScaling={false} style={styles.submitButtonText}>
                  Submit
                </Text>
              )}
            </TouchableOpacity>

            {/* Cancel Button */}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => navigation.goBack()}>
              <Text allowFontScaling={false} style={styles.cancelButtonText}>
                Cancel
              </Text>
            </TouchableOpacity>

            {/* <View style={styles.bottomPadding} /> */}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
      <AnimatedModal
        isOpen={modalOpen}
        title={modalTitle}
        message={modalMessage}
        type={modalType}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};

export default AddSales;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: 'white',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: '#fff',
    flexDirection: 'row',
  },
  selectedButton: {
    borderColor: '#00a896',
    backgroundColor: '#e0f7f4',
  },
  buttonText: {
    color: '#555',
    fontSize: 14,
  },
  selectedButtonText: {
    color: '#00796b',
    fontWeight: '600',
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#00796b',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  selectedRb: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00796b',
  },
  dropdownContainer: {
    paddingVertical: 8,
  },
  dropdown: {
    height: 50,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1.5,
    borderColor: 'gray',
  },

  inputContainer: {
    paddingVertical: 8,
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
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)', // ✅ semi-transparent overlay
    borderRadius: 8,
    zIndex: 10, // ensures it's on top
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

  cancelButton: {
    backgroundColor: '#E5E7EB',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  cancelButtonText: {
    color: 'black',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomPadding: {
    height: 40,
  },
  calculatedAmountText: {
    color: '#298573',
    fontSize: 14,
    marginTop: 4,
    fontStyle: 'italic',
  },
});
