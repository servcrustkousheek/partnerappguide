import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  ActivityIndicator,
  Modal,
  ScrollView,
  Alert,
  Linking,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import {useSelector, useDispatch} from 'react-redux';
import {GetDataRequest, PostDataRequest} from '../../Utils/APIKit';
import {GetBranchesList} from '../../Redux/slices/DashboardSlice';
import Toast from 'react-native-toast-message';
import {Dropdown} from 'react-native-element-dropdown';
import AddSaleModal from '../../Components/AddSaleModal';
import {AddSales} from '../../Stacks';
import CustomModal from '../../Components/CustomModal';
import DatePicker from 'react-native-date-picker';
import {handleApiError} from '../../ErrorScreens/HandleErrors';
import {SvgUri} from 'react-native-svg';
import LinearGradient from 'react-native-linear-gradient';
import Loading from '../../Components/Loading';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import PaymentSuccessModal from '../../Components/PaymentSuccessModal';
import {get} from 'react-native/Libraries/TurboModule/TurboModuleRegistry';
import {getIn} from 'formik';

const {width} = Dimensions.get('window');

const FilterModal = ({
  visible,
  onClose,
  branchesData,
  onApplyFilters,
  showDropdown,
  selectCustomerType, // ✅ new prop
  onCustomerTypeChange, // ✅ new callback
}) => {
  const today = new Date();
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  const categoryData = [
    {label: 'All', value: null},
    {label: 'B2B', value: 'b2b'},
    {label: 'B2C', value: 'b2c'},
  ];

  useEffect(() => {
    if (visible) resetToDefaults();
  }, [visible]);

  const resetToDefaults = () => {
    const today = new Date();
    setStartDate(today);
    setEndDate(today);
    setSelectedBranch(null);
  };

  const formatDate = date => {
    return date
      .toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
      .replace(/\//g, '-');
  };

  const handleSubmit = () => {
    const formatToDateString = date => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    onApplyFilters({
      startDate: formatToDateString(startDate),
      endDate: formatToDateString(endDate),
      branch: selectedBranch,
      customerType: selectCustomerType, // ✅ use prop (not local state)
    });
    onClose();
  };

  const clearFilters = () => {
    // const formatToDateString = date => {
    //   const year = date.getFullYear();
    //   const month = String(date.getMonth() + 1).padStart(2, '0');
    //   const day = String(date.getDate()).padStart(2, '0');
    //   return `${year}-${month}-${day}`;
    // };

    resetToDefaults();
    // onApplyFilters({
    //   startDate: formatToDateString(today),
    //   endDate: formatToDateString(today),
    //   branch: null,
    //   customerType: null,
    // });
    // onCustomerTypeChange(null); // ✅ reset parent value
    onClose();
  };

  return (
    <CustomModal visible={visible} onClose={onClose}>
      <ScrollView style={styles.filterContainer}>
        <Text style={styles.filterTitle}>Filters</Text>

        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Start Date</Text>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowStartDatePicker(true)}>
            <Text>{formatDate(startDate)}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>End Date</Text>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowEndDatePicker(true)}>
            <Text>{formatDate(endDate)}</Text>
          </TouchableOpacity>
        </View>

        {showDropdown && branchesData?.length > 0 && (
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Branch</Text>
            <Dropdown
              style={[
                styles.dropdown,
                {
                  borderColor: '#E5E7EB',
                  backgroundColor: '#F8FAFC',
                  borderWidth: 1,
                  marginBottom: 12,
                },
              ]}
              data={branchesData}
              labelField="label"
              valueField="value"
              placeholder="Select Branch"
              value={selectedBranch}
              onChange={item => setSelectedBranch(item.value)}
            />
          </View>
        )}

        {/* ✅ Customer Category */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Select Category Type</Text>
          <Dropdown
            style={[
              styles.dropdown,
              {
                borderColor: '#E5E7EB',
                backgroundColor: '#F8FAFC',
                borderWidth: 1,
                marginBottom: 12,
              },
            ]}
            data={categoryData}
            labelField="label"
            valueField="value"
            placeholder="Select Category Type"
            value={selectCustomerType} // ✅ bound to parent
            onChange={item => {
              onCustomerTypeChange(item.value); // ✅ updates parent + API
            }}
          />
        </View>

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Submit</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.clearButton} onPress={clearFilters}>
          <Text style={styles.clearButtonText}>Clear Filter</Text>
        </TouchableOpacity>

        {/* Date Pickers */}
        <DatePicker
          modal
          open={showStartDatePicker}
          date={startDate}
          mode="date"
          onConfirm={date => {
            setShowStartDatePicker(false);
            setStartDate(date);
          }}
          onCancel={() => setShowStartDatePicker(false)}
        />

        <DatePicker
          modal
          open={showEndDatePicker}
          date={endDate}
          mode="date"
          onConfirm={date => {
            setShowEndDatePicker(false);
            setEndDate(date);
          }}
          onCancel={() => setShowEndDatePicker(false)}
        />
      </ScrollView>
    </CustomModal>
  );
};

const PaymentConfirmationAlert = ({
  visible,
  onConfirm,
  onCancel,
  title = 'Confirm Payment',
  message = 'This will finalize the transaction and update the payment status. Please review all details before proceeding.',
  warningText = 'This action cannot be undone.',
  confirmText = 'Confirm Payment',
  cancelText = 'Cancel',
}) => {
  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.alertContainer}>
          {/* Warning Icon */}
          <View style={styles.iconContainer}>
            <View style={styles.warningIcon}>
              <Text style={styles.exclamationMark}>!</Text>
            </View>
          </View>

          {/* Title */}
          <Text style={styles.title}>{title}</Text>

          {/* Message */}
          <Text style={styles.message}>{message}</Text>

          {/* Warning Text */}
          <Text style={styles.warningText}>{warningText}</Text>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={onConfirm}
              activeOpacity={0.8}>
              <Text style={styles.confirmButtonText}>{confirmText}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onCancel}
              activeOpacity={0.8}>
              <Text style={styles.cancelButtonText}>{cancelText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const OrderDetailsModal = ({visible, onClose, orderDetails, setShowAlert}) => {
  const [load, setLoad] = useState(false);
  const [invoiceLoad, setInvoiceLoad] = useState(false);
  console.log('order data :', orderDetails);
  const getInvoice = async () => {
    if (!orderDetails?.id) {
      Alert.alert('Info', 'No order selected');
      return;
    }

    try {
      setInvoiceLoad(true);
      const res = await GetDataRequest(
        `orders/getPreSignedUrl/${orderDetails?.invoiceUrl}`,
        null,
        'default',
      );

      console.log('Pre-signed  invoiceURL response:', res);

      if (res?.status !== 200 || !res.data?.url)
        throw new Error('Invalid pre-signed URL response');

      // Step 3: Open Invoice in browser
      Linking.openURL(res.data.url);

      console.log('Successfully opened Invoice URL');
    } catch (error) {
      console.error('Error in getInvoice:', error);
      let errorMessage = 'Failed to download Invoice';
      if (error.message === 'Failed to get Invoice URL') {
        errorMessage = 'Unable to retrieve Invoice. Please try again later.';
      } else if (error.message === 'Invalid pre-signed URL response') {
        errorMessage =
          'Error in generating download link. Please contact support.';
      } else if (error.message.includes('EUNSPECIFIED')) {
        errorMessage =
          'Unable to open Invoice. It may have been downloaded to your device.';
      }
      Alert.alert('Error', errorMessage);
    } finally {
      setInvoiceLoad(false); // ✅ Stop loader
    }
  };

  const getDeliveryChallan = async () => {
    if (!orderDetails?.id) {
      Alert.alert('Info', 'No order selected');
      return;
    }

    try {
      setLoad(true); // ✅ Start loader

      // Step 1: Generate DC
      const dcRes = await GetDataRequest(
        `orders/generateDCForIdDS/${orderDetails.id}`,
        null,
        'default',
      );

      console.log('Delivery Challan URL response:dcRes', dcRes);

      if (dcRes?.status !== 200 && dcRes?.status !== 201)
        throw new Error('Failed to get Delivery Challan URL');

      const dcUrl = dcRes.data?.deliveryChallanUrl;
      if (!dcUrl) throw new Error('Delivery Challan URL missing');

      // Step 2: Get pre-signed URL
      const res = await GetDataRequest(
        `orders/getPreSignedUrl/${dcUrl}`,
        null,
        'default',
      );

      console.log('Pre-signed URL response:', res);

      if ((res?.status === 200 || res?.status === 201) && res.data?.url) {
        await Linking.openURL(res.data.url);
        console.log('✅ Successfully opened Delivery Challan URL');
      } else {
        throw new Error('Invalid pre-signed URL response');
      }
    } catch (error) {
      console.error('❌ Error in getDeliveryChallan:', error);

      let errorMessage = 'Failed to download Delivery Challan';
      if (error.message === 'Failed to get Delivery Challan URL') {
        errorMessage =
          'Unable to retrieve Delivery Challan. Please try again later.';
      } else if (error.message === 'Invalid pre-signed URL response') {
        errorMessage =
          'Error in generating download link. Please contact support.';
      } else if (error.message.includes('EUNSPECIFIED')) {
        errorMessage =
          'Unable to open Delivery Challan. It may have been downloaded to your device.';
      } else if (error.message === 'Delivery Challan URL missing') {
        errorMessage = 'No Delivery Challan URL returned from server.';
      }

      Alert.alert('Error', errorMessage);
    } finally {
      setLoad(false); // ✅ Stop loader always (success or failure)
    }
  };

  const renderDetailRow = (label, value) => (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailColon}>:</Text>
      <Text style={styles.detailValue}>{value ?? 'N/A'}</Text>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Fixed Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{orderDetails?.id}</Text>
            <TouchableOpacity onPress={onClose}>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/cancelblack.svg'
                }
                height={30}
                width={30}
              />
            </TouchableOpacity>
          </View>

          {/* Scrollable Body */}
          <ScrollView
            style={styles.modalBody}
            contentContainerStyle={{paddingBottom: 20}}
            keyboardShouldPersistTaps="handled">
            {/* Always show these fields */}
            {renderDetailRow(
              'Customer Type',
              orderDetails?.customerType.toUpperCase(),
            )}
            {renderDetailRow('Customer Name', orderDetails?.customerName)}
            {renderDetailRow('Phone Number', orderDetails?.phoneNum)}
            {renderDetailRow('Aggregates', orderDetails?.productName)}
            {renderDetailRow('Quantity', orderDetails?.quantityValueDs)}
            {renderDetailRow('Payment Mode', orderDetails?.paymentMode)}
            {renderDetailRow('Payment Status', orderDetails?.paymentStatus)}
            {renderDetailRow('Bill Amount', orderDetails?.billAmount)}
            {renderDetailRow('Vehicle No', orderDetails?.vehicleNo)}
            {renderDetailRow('Settled', orderDetails?.settledAmount)}
            {renderDetailRow('Balance', orderDetails?.balance)}
            {orderDetails?.customerType.toLowerCase() === 'b2b' &&
            orderDetails?.gstIn
              ? renderDetailRow('GST Number', orderDetails.gstIn)
              : null}
            {orderDetails?.customerType.toLowerCase() === 'b2b' &&
            orderDetails?.companyName
              ? renderDetailRow('Company Name', orderDetails.companyName)
              : null}
            {renderDetailRow('Created On', orderDetails?.createdAt)}

            {/* Conditional Buttons */}
            {orderDetails?.paymentMode === 'PAYONDELIVERY' &&
            orderDetails?.paymentStatus === 'PENDING' ? (
              <TouchableOpacity
                style={styles.CPButton}
                onPress={() => setShowAlert(true)}>
                <Text style={styles.CPButtonText}>Confirm Payment</Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              style={[
                styles.dcButton,
                load && {opacity: 0.6}, // Dim button when disabled
              ]}
              onPress={getDeliveryChallan}
              disabled={load} // ✅ Disable while loading
            >
              {load ? (
                <ActivityIndicator size="small" color="#25786D" />
              ) : (
                <Text style={styles.dcButtonText}>DC</Text>
              )}
            </TouchableOpacity>
            {/* invoice */}
            <TouchableOpacity
              style={[
                styles.dcButton,
                load && {opacity: 0.6}, // Dim button when disabled
              ]}
              onPress={getInvoice}
              disabled={invoiceLoad} // ✅ Disable while loading
            >
              {invoiceLoad ? (
                <ActivityIndicator size="small" color="#25786D" />
              ) : (
                <Text style={styles.dcButtonText}>Invoice</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const SalesAggregates = ({navigation}) => {
  const [salesData, setSalesData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [showAddSale, setShowAddSale] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectCustomerType, setSelectCustomerType] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [defaultBranchId, setDefaultBranchId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [currentFilters, setCurrentFilters] = useState(null);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [showAlert, setShowAlert] = useState(false);
  const {userDetails, BranchesCount} = useSelector(state => state.Auth);
  const {branchesList} = useSelector(state => state.Dash);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const dispatch = useDispatch();
  const navigation1 = useNavigation();
  const plus = '\uFF0B'; // ＋
  const checkmark = '\u2714'; // ✔

  const categoryData = [
    {label: 'All', value: null},
    {label: 'B2B', value: 'b2b'},
    {label: 'B2C', value: 'b2c'},
  ];

  // Initial setup based on user role
  // Initial setup when component mounts
  useEffect(() => {
    console.log('Component mounted - initializing data');
    setupByUserRole();

    // Add navigation listener as a backup method
    const unsubscribe = navigation?.addListener('focus', () => {
      if (!isFirstLoad) {
        console.log('Navigation listener: screen focused');
        refreshDataWithoutFilters(selectCustomerType);
      }
    });

    // Cleanup navigation listener
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [userDetails, BranchesCount]);

  const setupByUserRole = () => {
    const userRole = userDetails?.['custom:role']?.toLowerCase();
    const stockCompanyId = userDetails?.['custom:companyId'];

    if (userRole === 'admin') {
      setIsAdmin(true);
      if (BranchesCount?.[0]?.branchesCount > 1) {
        dispatch(
          GetBranchesList(
            `companybranches/getBranches/${stockCompanyId}`,
            null,
            'onboard',
          ),
        );
        setShowDropdown(true);
        setSelectedBranch(null); // Set to null for "All" branches
        fetchSalesData(null); // Fetch data for all branches
      } else {
        // Admin with single branch
        const singleBranchId = BranchesCount?.[0]?.branchId;
        setDefaultBranchId(singleBranchId);
        setSelectedBranch(singleBranchId);
        fetchSalesData(singleBranchId);
      }
    } else if (userRole === 'manager') {
      // Manager role
      setIsAdmin(false);
      const managerBranchId = userDetails?.['custom:branchId'];
      setDefaultBranchId(managerBranchId);
      fetchSalesData(managerBranchId);
    }
  };

  // 2. Add these handler functions in SalesAggregates component (before return statement):
  const handleConfirmPayment = async () => {
    console.log('Payment confirmed for order:', selectedOrder?.id);
    const body = {
      companyId: userDetails?.['custom:companyId'],
      branchId: isAdmin ? selectedBranch : defaultBranchId,
      id: selectedOrder?.id,
    };

    console.log('Payment confirmed for order body:', JSON.stringify(body));

    try {
      // Replace with your actual API endpoint
      const response = await PostDataRequest(
        'orders/settlePaymentOfDirectSalesUsingActionButton',
        body,
        'default',
      );

      if (response?.status === 200 || response?.status === 201) {
        console.log('Success! About to show success modal'); // Add this debug log

        // Show success modal
        setShowSuccessModal(true);
        console.log('showSuccessModal set to true');

        // Refresh the data to show updated status
        fetchSalesData(selectedBranch, currentFilters);
      }
    } catch (error) {
      handleApiError(error, 'Error confirming payment');
    }

    setShowAlert(false);
    setShowOrderDetails(false);
  };

  const handleCancelPayment = () => {
    console.log('Payment confirmation cancelled');
    setShowAlert(false);
  };

  // React Navigation's useFocusEffect to refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const refreshOnFocus = async () => {
        // Skip refresh on initial mount since useEffect already handles initial data loading
        if (isFirstLoad) {
          setIsFirstLoad(false);
          return;
        }

        console.log('Screen focused - refreshing data without filters');
        await refreshDataWithoutFilters(selectCustomerType);
      };

      refreshOnFocus();

      return () => {
        // Cleanup when screen loses focus
        console.log('Screen unfocused');
      };
    }, []), // Empty dependency array ensures it runs on every focus
  );

  // Add useEffect to watch for selectedBranch changes
  useEffect(() => {
    // Only run if not the first load (avoid double data fetch on init)
    if (!isFirstLoad) {
      fetchSalesData(selectedBranch, currentFilters);
    }
  }, [selectedBranch]);

  // Function to refresh data without any date filters
  const refreshDataWithoutFilters = async selectCustomerType => {
    setRefreshing(true);
    setCurrentFilters(null); // Clear any active filters

    try {
      const body = {
        companyId: userDetails?.['custom:companyId'],
        branchId: isAdmin ? selectedBranch : defaultBranchId,
        customerType: selectCustomerType,
      };

      console.log('Fetching fresh data with body:', JSON.stringify(body));
      const response = await PostDataRequest(
        'orders/directSalesAlongWithFilters',
        body,
        'default',
      );

      console.log('response in the refreshDataWithoutFilters', response);

      if (response?.status === 200 || response?.status === 201) {
        console.log('Data refresh successful, items:', response.data.length);
        console.log('Data refresh successful, items:', response.data);
        setSalesData(response.data);
      } else {
        console.log(
          'Data refresh received unexpected status:',
          response?.status,
        );
      }
    } catch (error) {
      console.error('Error in refreshDataWithoutFilters:', error);
      handleApiError(error, 'Error refreshing sales data');
    } finally {
      setRefreshing(false);
    }

    return true; // Return to indicate completion
  };

  const fetchSalesData = async (branchId, filters = null) => {
    try {
      const body = {
        companyId: userDetails?.['custom:companyId'],
        branchId: isAdmin ? branchId : defaultBranchId,
        customerType: selectCustomerType,
        ...(filters && {
          startDate: filters.startDate,
          endDate: filters.endDate,
          branch: filters.branch,
          customerType: filters.customerType,
        }),
      };
      console.log('body in the fetch sales', body);
      console.log('filters in the fetch sales', filters);
      setLoading(true);

      console.log('Fetching sales data with body:', JSON.stringify(body));
      const response = await PostDataRequest(
        'orders/directSalesAlongWithFilters',
        body,
        'default',
      );

      console.log('response in the fetch sales', response);

      if (response?.status === 200 || response?.status === 201) {
        setSalesData(response.data);

        console.log('res', response.data);
        // console.log('Data fetched successfully, items:', response.data.length);
        // console.log('Data fetched successfully, items:', response.data);
      }
    } catch (error) {
      handleApiError(error, 'Error fetching sales data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Handle pull-to-refresh
  const onRefresh = useCallback(() => {
    console.log('Pull-to-refresh triggered');
    refreshDataWithoutFilters(selectCustomerType);
  }, []);

  // Transform branches data for dropdown
  const branchesData = [
    {label: 'All', value: null},
    ...(branchesList?.map(branch => ({
      label: branch.branchName,
      value: branch.id,
    })) || []),
  ];

  console.log('branch data as per the dropdown', branchesData);
  console.log('branch data as per the dropdown to list', branchesList);

  const handleOrderPress = order => {
    setSelectedOrder(order);
    setShowOrderDetails(true);
  };

  const renderSaleItem = ({item}) => (
    <TouchableOpacity style={styles.saleCard}>
      <View>
        <SvgUri
          uri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/whitetruck.svg'
          }
          height={52}
          width={52}
        />
      </View>
      <View style={styles.saleInfo}>
        <Text style={styles.saleId}>{item.id}</Text>
        <Text style={styles.saleDate}>{item.createdAt}</Text>
      </View>
      <TouchableOpacity
        style={styles.arrowContainer}
        onPress={() => handleOrderPress(item)}>
        <SvgUri
          uri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/fowardoutline.svg'
          }
          height={28}
          width={28}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const filteredSales = salesData.filter(sale =>
    sale.id.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#FFFFFF', '#5372E7']} style={styles.container}>
        <View style={styles.header1}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation1.navigate('AddSales')}>
            <View style={styles.addButton1}>
              <SvgUri
                uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/plus.svg"
                //"https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/plus.svg"
                width={18}
                height={18}
              />
              <Text style={styles.addButtonText}>Add Sales</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() =>
              navigation1.navigate('settlepage', {
                companyId: userDetails?.['custom:companyId'],
                branchId: isAdmin ? selectedBranch : defaultBranchId,
              })
            }>
            <View style={styles.addButton1}>
              <SvgUri
                uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/check.svg"
                //"https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/plus.svg"
                width={22}
                height={22}
              />
              <Text Text style={styles.addButtonText}>
                Settle{' '}
              </Text>
            </View>
            {/* <Text style={[styles.addButtonText, {color: 'white'}]}>
              ＋ Add Sales
            </Text>
            <Text style={[styles.addButtonText, {color: 'white'}]}>
              ✔ Settle
            </Text> */}
          </TouchableOpacity>
        </View>

        <View style={styles.dropdownContainer}>
          <Dropdown
            // style={styles.dropdown ,borderColor:"#E5E7EB",backgroundColor:#F8FAFC,borderWidth:1}
            style={[
              styles.dropdown,
              {
                borderColor: '#E5E7EB',
                backgroundColor: '#F8FAFC',
                borderWidth: 1,
              },
            ]}
            data={categoryData}
            labelField="label"
            valueField="value"
            placeholder="Select Category Type"
            value={selectCustomerType}
            dropdownPosition="bottom"
            onChange={item => {
              setSelectCustomerType(item.value);
              refreshDataWithoutFilters(item.value);
            }}
          />
        </View>

        <View style={styles.header}>
          <View style={styles.searchContainer}>
            <Image
              source={{uri: 'search'}}
              style={styles.searchIcon}
              resizeMode="contain"
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search order ID"
              placeholderTextColor="#666"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setShowFilter(true)}>
            <Image
              source={{uri: 'filters'}}
              style={styles.filterIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        {loading && <Loading />}

        {salesData.length > 0 ? (
          <View style={{paddingBottom: 80, flex: 1}}>
            <FlatList
              data={filteredSales}
              renderItem={renderSaleItem}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={['#298573']}
                  tintColor={'#298573'}
                  progressViewOffset={10}
                />
              }
              onEndReachedThreshold={0.5}
            />
          </View>
        ) : (
          <View style={styles.noDataContainer}>
            <ScrollView
              contentContainerStyle={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={['#298573']}
                  tintColor={'#298573'}
                />
              }>
              <SvgUri
                uri={
                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/nodata.svg'
                }
                style={styles.noDataImage}
              />
            </ScrollView>
          </View>
        )}

        <OrderDetailsModal
          visible={showOrderDetails}
          onClose={() => setShowOrderDetails(false)}
          orderDetails={selectedOrder}
          setShowAlert={setShowAlert} // Add this prop
        />

        {/* <FilterModal
          visible={showFilter}
          onClose={() => setShowFilter(false)}
          branchesData={branchesData}
          showDropdown={isAdmin && BranchesCount?.[0]?.branchesCount > 1}
          onApplyFilters={filters => {
            if (filters) {
              setCurrentFilters({
                startDate: filters.startDate,
                endDate: filters.endDate,
              });
              fetchSalesData(filters.branch, {
                startDate: filters.startDate,
                endDate: filters.endDate,
              });
              // Update the selected branch state to keep UI consistent
              setSelectedBranch(filters.branch);
            } else {
              setCurrentFilters(null);
              fetchSalesData(selectedBranch);
            }
          }}
        /> */}
        <FilterModal
          visible={showFilter}
          onClose={() => setShowFilter(false)}
          branchesData={branchesData}
          showDropdown={isAdmin && BranchesCount?.[0]?.branchesCount > 1}
          // ✅ Pass category and handler
          selectCustomerType={selectCustomerType}
          onCustomerTypeChange={newType => {
            setSelectCustomerType(newType);
            // refreshDataWithoutFilters(newType); // ✅ API call when updated
          }}
          onApplyFilters={filters => {
            if (filters) {
              setCurrentFilters({
                startDate: filters.startDate,
                endDate: filters.endDate,
              });
              fetchSalesData(filters.branch, {
                startDate: filters.startDate,
                endDate: filters.endDate,
                customerType: filters.customerType, // ✅ include category
              });
              setSelectedBranch(filters.branch);
              setSelectCustomerType(filters.customerType); // ✅ sync outer state
            } else {
              setCurrentFilters(null);
              fetchSalesData(selectedBranch);
            }
          }}
        />

        {/* <AddSaleModal
          visible={showAddSale}
          onClose={() => setShowAddSale(false)}
          onSaleAdded={handleSaleAdded}
        /> */}

        <PaymentConfirmationAlert
          visible={showAlert}
          onConfirm={handleConfirmPayment}
          onCancel={handleCancelPayment}
          title="Confirm Payment"
          message="This will finalize the transaction and update the payment status. Please review all details before proceeding."
          warningText="This action cannot be undone."
          confirmText="Confirm Payment"
          cancelText="Cancel"
        />
        <PaymentSuccessModal
          visible={showSuccessModal}
          onClose={() => setShowSuccessModal(false)}
          title="Payment Settled"
          message="Your Payment request has been submitted Successfully"
        />
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  linear: {
    flex: 1,
  },
  header1: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 5,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 5,
    gap: 8,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: {
    width: 20,
    height: 20,
    tintColor: '#666',
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#000',
    fontSize: 16,
  },
  filterButton: {
    backgroundColor: '#298573',
    padding: 8,
    borderRadius: 8,
    height: 40,
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterIcon: {
    width: 24,
    height: 24,
    tintColor: '#FFFFFF',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
  },
  addButton: {
    backgroundColor: '#298573',

    borderRadius: 8,
    height: 42,
    justifyContent: 'center',
    width: '45%',
    alignItems: 'center',
  },
  addButton1: {
    flexDirection: 'row', // icon + text in a row
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 5, // spacing between icon & text
  },
  listContainer: {
    padding: 16,
  },
  saleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  iconContainer: {
    backgroundColor: '#64C882',
    padding: 12,
    borderRadius: 32,
    width: 50,
    height: 50,
  },
  truckIcon: {
    width: 24,
    height: 24,
    tintColor: '#FFFFFF',
  },
  saleInfo: {
    flex: 1,
    marginLeft: 12,
  },
  saleId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  saleDate: {
    fontSize: 14,
    color: '#666',
  },
  arrowContainer: {
    padding: 8,
  },
  arrowIcon: {
    width: 24,
    height: 24,
    tintColor: 'black',
    transform: [{rotate: '-180deg'}],
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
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
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  closeIcon: {
    width: 28,
    height: 28,
    tintColor: 'black',
  },
  modalBody: {
    padding: 2,
    // marginBottom: 96,
    // backgroundColor: 'skyblue',
    paddingHorizontal: 26,
  },
  detailRow: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  detailLabel: {
    width: 140,
    fontSize: 18,

    color: '#333',
    fontWeight: '400',
  },
  detailColon: {
    width: 15,
    fontSize: 18,
    color: '#666',
  },
  detailValue: {
    flex: 1,
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
  },
  CPButton: {
    backgroundColor: '#298573',
    // marginHorizontal: 16,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  CPButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  dcButton: {
    backgroundColor: '#D1D5DB',
    marginBottom: 8,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  dcButtonText: {
    // color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
    color: 'black',
  },

  dropdownContainer: {
    paddingHorizontal: 16,
  },
  dropdown: {
    height: 50,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1.5,
    borderColor: 'gray',
    // bottomMargin: 10,
  },
  messageText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  filterContainer: {
    padding: 20,
  },
  filterTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    color: '#000',
  },
  filterSection: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  dateInput: {
    backgroundColor: '#F5F6FA',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  filterDropdown: {
    backgroundColor: '#F5F6FA',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  submitButton: {
    backgroundColor: '#298573',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#298573',
  },
  clearButtonText: {
    color: '#298573',
    fontSize: 16,
    fontWeight: '600',
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noDataImage: {
    width: 120,
    height: 120,
    marginBottom: 16,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  alertContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    marginBottom: 16,
  },
  warningIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFC107',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exclamationMark: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 16,
  },
  warningText: {
    fontSize: 14,
    color: '#DC3545',
    textAlign: 'center',
    marginBottom: 24,
    fontWeight: '500',
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  confirmButton: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '500',
  },

  // tabItem: {
  //   height: 40,
  //   width: SCREEN_WIDTH / 2.3,
  //   alignItems: 'center',
  //   flexDirection: 'row',
  //   borderRadius: 10,
  //   borderWidth: 0.5,
  //   borderColor: '#B6B0B0',
  //   justifyContent: 'space-around',
  //   paddingHorizontal: 5,
  // },

  //    tabBar: {
  //   flexDirection: 'row',
  //   backgroundColor: 'white',
  //   paddingVertical: 10,
  //   justifyContent: 'space-between',
  //   paddingHorizontal: 16,
  // },
});

export default SalesAggregates;
