import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  Text,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {Dropdown} from 'react-native-element-dropdown';
import {useDispatch, useSelector} from 'react-redux';
import {GetDataRequest} from '../../../../Utils/APIKit';
import Button from '../../../../Components/Button';
import {SCREEN_WIDTH} from '../../../../Utils/Dimensions';
import {
  AddTripDetails,
  UpdateTripDetails,
} from '../../../../Redux/slices/BricksSalesSlice';
import SuccessBottomSheet from '../../../../Components/SuccessBottomSheet';
import SuccessPage from '../../../../Components/SuccessPage';
import Toast from 'react-native-toast-message';
import {useBottomSheetModal} from '@gorhom/bottom-sheet';
import CalendarModal from '../../../Profile/CalendarModal';
import CustomCalendar from '../../../../Components/CustomCalender';
import DatePicker from 'react-native-date-picker';
import {SvgUri} from 'react-native-svg';

const validationSchemaold = Yup.object().shape({
  vehicleNumber: Yup.string().required('Vehicle selection is required'),
  driverName: Yup.string().required('Driver name is required'),
  driverContactNumber: Yup.string()
    .matches(/^[0-9]{10}$/, 'Must be a valid 10-digit number')
    .required('Driver number is required'),
});

const validationSchema = Yup.object().shape({
  deliveryType: Yup.string().required('Delivery type is required'),

  // ✅ SELF VALIDATION
  vehicleNumber: Yup.string().when('deliveryType', {
    is: val => val === 'Self',
    then: schema => schema.required('Vehicle selection is required'),
    otherwise: schema => schema.notRequired(),
  }),

  driverName: Yup.string().when('deliveryType', {
    is: val => val === 'Self',
    then: schema =>
      schema
        .required('Driver name is required')
        .matches(/^[A-Za-z\s]+$/, 'Enter only letters for driver name'),
    otherwise: schema => schema.notRequired(),
  }),

  driverContactNumber: Yup.string().when('deliveryType', {
    is: val => val === 'Self',
    then: schema =>
      schema
        .required('Driver contact number is required')
        .matches(/^[0-9]{10}$/, 'Enter a valid 10-digit phone number'),
    otherwise: schema => schema.notRequired(),
  }),
});

const AddTrip = ({title}) => {
  const dispatch = useDispatch();
  const {SingleOrderDetails, GetVehicles} = useSelector(state => state.Bricks);
  const [load, setLoad] = useState(false);
  const SuccessBottomSheetRef = useRef(null);
  const FailedBottomSheetRef = useRef(null);
  const scrollViewRef = useRef(null);
  const driverNameRef = useRef(null);
  const driverPhoneRef = useRef(null);
  const {dismiss, dismissAll} = useBottomSheetModal();

  const [tripDetails, setTripDetails] = useState({
    orderId: SingleOrderDetails?.id,
    deliveryCharges: SingleOrderDetails?.deliveryCharges,
    companyId: SingleOrderDetails?.companyId,
    branchId: SingleOrderDetails?.branchId,
    quantityValue: SingleOrderDetails?.quantityValue,
    driverName:
      SingleOrderDetails?.tripDetails?.length > 0
        ? SingleOrderDetails?.tripDetails[0]?.driverName || ''
        : '',
    driverContactNumber:
      SingleOrderDetails?.tripDetails?.length > 0
        ? SingleOrderDetails?.tripDetails[0]?.driverContactNumber || ''
        : '',
    vehicleNumber:
      SingleOrderDetails?.tripDetails?.length > 0
        ? SingleOrderDetails?.tripDetails[0]?.vehicleNumber || ''
        : '',

    expectedDispatchDate: SingleOrderDetails?.expectedDispatchDateStr || '',
    deliveryType: 'Self',
    vehicleType: SingleOrderDetails?.tyretypeName,
  });

  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [displayTyreType, setDisplayTyreType] = useState('');
  const [loading, setLoading] = useState(false);
  const [driverStatusMessage, setDriverStatusMessage] = useState('');
  const [driverStatusType, setDriverStatusType] = useState('');
  const [isLogisticsRequested, setIsLogisticsRequested] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const [tripAction, setTripAction] = useState('add');

  useEffect(() => {
    if (GetVehicles?.length > 0) {
      console.log('vehicles List:bricks', GetVehicles);
      // Set display tyre type from first vehicle
      const firstVehicleTyreType = GetVehicles[0]?.tyreTypeName || '';
      setDisplayTyreType(
        firstVehicleTyreType.charAt(0).toUpperCase() +
          firstVehicleTyreType.slice(1),
      );

      // const filtered = GetVehicles.filter(vehicle => {
      //   return (
      //     vehicle.vehicleCategory === 'SHIPPING' &&
      //     vehicle.vehicleStatus === 'ACTIVE'
      //   );
      // });
      setFilteredVehicles(GetVehicles);
    }
  }, []);

  console.log('single order details 139999999999999', SingleOrderDetails);

  // Keyboard event listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      e => {
        setKeyboardHeight(e.endCoordinates.height);
      },
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      },
    );

    return () => {
      keyboardDidHideListener?.remove();
      keyboardDidShowListener?.remove();
    };
  }, []);

  // Check if logistics is requested added
  useEffect(() => {
    if (SingleOrderDetails?.tripDetails.length > 0) {
      const value = SingleOrderDetails?.tripDetails?.[0]?.logExtRequested;
      const value2 =
        SingleOrderDetails?.tripDetails?.[0]?.logisticsDeliveredBy?.toUpperCase();

      console.log('single order details', SingleOrderDetails);
      console.log('value2', value2);
      console.log('value', value);
      setIsLogisticsRequested(
        value?.toUpperCase() === 'YES' || value2 === 'SELF',
      );
    }

    console.log('isLogisticsRequested', isLogisticsRequested);
  }, [SingleOrderDetails]);

  // Function to handle input focus and scroll to the field
  const handleInputFocus = inputRef => {
    setTimeout(() => {
      if (inputRef?.current && scrollViewRef?.current) {
        inputRef.current.measureInWindow((x, y, width, height) => {
          const screenHeight = Dimensions.get('window').height;
          const keyboardOffset = keyboardHeight > 0 ? keyboardHeight : 280; // Default keyboard height
          const targetY = Math.max(
            0,
            y + height - screenHeight + keyboardOffset + 50,
          );

          scrollViewRef.current.scrollTo({
            y: targetY,
            animated: true,
          });
        });
      }
    }, 100);
  };

  const checkDriverStatus = async phoneNumber => {
    if (phoneNumber.length === 10) {
      setLoading(true);
      try {
        const response = await GetDataRequest(
          `tripDetails/checkDriverStatus/${phoneNumber}`,
          null,
          'default',
        );

        if (response && (response.status === 200 || response.status === 201)) {
          const status = response.data;
          let message = '';
          let type = '';
          console.log(status);

          switch (status) {
            case 'INACTIVE':
              message = '⚠️ No active driver found with this number.';
              type = 'error';
              break;
            case 'ONTRIP':
              message = '🚧 Driver is currently on another trip.';
              type = 'error';
              break;

            default:
              message = '✅ Driver is available.';
              type = 'success';
          }

          setDriverStatusMessage(message);
          setDriverStatusType(type);
        } else {
          const errorMessage =
            response?.data?.errorMessage || 'Unexpected error.';
          Toast.show({type: 'error', text1: 'Error', text2: errorMessage});
          setDriverStatusMessage(errorMessage);
          setDriverStatusType('error');
        }
      } catch (error) {
        const errorMessage = '⚠️ Unable to verify driver status.';
        Toast.show({type: 'error', text1: 'Error', text2: errorMessage});
        setDriverStatusMessage(errorMessage);
        setDriverStatusType('error');
      } finally {
        setLoading(false);
      }
    } else {
      setDriverStatusMessage('');
      setDriverStatusType('');
    }
  };

  const handleAddTrip = async values => {
    // Check driver status if needed

    if (
      values.driverContactNumber.length === 10 &&
      driverStatusType === 'error'
    ) {
      // Don't proceed if driver status check failed
      return;
    }

    setLoad(true);
    try {
      let response;

      if (values.deliveryType === 'Self') {
        response = await dispatch(
          AddTripDetails(
            'tripDetails/create',
            {
              orderId: tripDetails?.orderId,
              vehicleNumber: values?.vehicleNumber,
              deliveryCharges: tripDetails?.deliveryCharges,
              driverName: values?.driverName,
              driverContactNumber: values?.driverContactNumber,
              companyId: tripDetails?.companyId,
              branchId: tripDetails?.branchId,
              logisticsDeliveredBy: 'self',
            },
            'default',
          ),
        );
      } else {
        console.log('formated time', formattedTime);
        setTripAction('thirdParty');
        response = await dispatch(
          AddTripDetails(
            'RequestThirdPartyLogistics',
            {
              orderId: tripDetails?.orderId,
              expectedDispatchDate: expDisData,
              pickupDate: formattedDate,
              quantity: tripDetails?.vehicleType,
              pickupTime: formattedTime,
            },
            'logistic',
          ),
        );
      }
      if (response?.status.toUpperCase() === 'SUCCESS') {
        console.log('Order Confirmed Successfully:', response.data);
        // Toast.show({
        //   type: 'success',
        //   text1: 'Trip Added',
        // });
        setLoad(false);
        SuccessBottomSheetRef.current?.present();
      } else {
        console.log('Failed to confirm order');
        // Toast.show({
        //   type: 'error',
        //   text1: 'Error',
        //   text2: response?.error || 'Failed to add trip',
        // });
        setLoad(false);
      }
    } catch (error) {
      console.error('Error confirming order:', error);
      handleApiError(error, 'Error fetching aggregate types');
      // Toast.show({
      //   type: 'error',
      //   text1: 'Error',
      //   text2:
      //     error.response?.data?.errorMessage ||
      //     'An error occurred while adding the trip',
      // });
      setLoad(false);
      FailedBottomSheetRef.current?.present();
    } finally {
      setLoad(false);
    }
  };

  const handleUpdateTrip = async values => {
    // Check driver status if phone number changed

    setTripAction('update');
    if (
      values.driverContactNumber !==
        SingleOrderDetails?.tripDetails[0]?.driverContactNumber &&
      driverStatusType === 'error'
    ) {
      // Don't proceed if driver status check failed
      return;
    }

    setLoad(true);
    try {
      const response = await dispatch(
        UpdateTripDetails(
          `tripDetails/${SingleOrderDetails?.tripDetails[0]?.id}`,
          {
            ...SingleOrderDetails?.tripDetails[0],
            vehicleNumber: values?.vehicleNumber,
            driverName: values?.driverName,
            driverContactNumber: values?.driverContactNumber,
          },
          'default',
        ),
      );

      if (response?.status === 'SUCCESS') {
        console.log('Order Confirmed Successfully:', response.data);
        Toast.show({
          type: 'success',
          text1: 'Trip Updated',
        });
        setLoad(false);
        SuccessBottomSheetRef.current?.present();
      } else {
        console.log('Failed to confirm order');
        // Toast.show({
        //   type: 'error',
        //   text1: 'Error',
        //   text2: response?.error || 'Failed to update trip',
        // });
        setLoad(false);
        SuccessBottomSheetRef.current?.present();
      }
    } catch (error) {
      console.error('Error confirming order:', error);
      // Toast.show({
      //   type: 'error',
      //   text1: 'Error',
      //   text2:
      //     error.response?.data?.errorMessage ||
      //     'An error occurred while updating the trip',
      // });
      setLoad(false);
      FailedBottomSheetRef.current?.present();
    } finally {
      setLoad(false);
    }
  };

  // complete calender code is here
  const getLocalISODate = (date = new Date()) => {
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);
    return localDate.toISOString().split('T')[0];
  };

  const [isCalenderVisible, setCalenderVisible] = useState(false);

  const [tempRange, setTempRange] = useState({
    startDate: getLocalISODate(),
    endDate: getLocalISODate(),
  });

  const [selectedDate, setSelectedDate] = useState(getLocalISODate());

  useEffect(() => {
    if (!tripDetails || !tripDetails.expectedDispatchDate) return;
    const expectedDispatchDate = tripDetails.expectedDispatchDate;
    const parseBackendDate = dateStr => {
      if (!dateStr) return null;
      const [day, month, year] = dateStr.split('/');
      const parsed = new Date(`${year}-${month}-${day}T00:00:00`);
      return isNaN(parsed) ? null : parsed;
    };

    const backendDateObj = parseBackendDate(expectedDispatchDate);
    if (!backendDateObj) {
      console.warn('⚠️ Could not parse expectedDispatchDate');
      return;
    }

    // ✅ Normalize today & tomorrow in local time
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    // console.log('📅 Today:', getLocalISODate(today));
    // console.log('📅 Tomorrow:', getLocalISODate(tomorrow));
    // console.log('📅 Backend:', getLocalISODate(backendDateObj));

    const diffDays = Math.floor(
      (backendDateObj - today) / (1000 * 60 * 60 * 24),
    );

    let defaultDate = tomorrow;

    if (diffDays === 0) defaultDate = today;
    else if (diffDays === 1) defaultDate = tomorrow;
    else if (diffDays > 1) defaultDate = tomorrow;
    else defaultDate = today;

    console.log('✅ Default Selected Date:', getLocalISODate(defaultDate));

    const formatted = getLocalISODate(defaultDate);
    setTempRange({
      startDate: formatted,
      endDate: formatted,
    });
    setSelectedDate(formatted);
  }, [tripDetails?.expectedDispatchDate]);

  const handleConfirm = () => {
    if (!tempRange?.startDate) {
      Alert.alert('Error', 'Please select a date.');
      return;
    }

    const finalRange = {
      startDate: tempRange.startDate,
      endDate: tempRange.endDate || tempRange.startDate,
    };

    const formattedRange =
      finalRange.startDate === finalRange.endDate
        ? finalRange.startDate
        : `${finalRange.startDate} to ${finalRange.endDate}`;

    setSelectedDate(formattedRange);
    setCalenderVisible(false);
  };

  const formatDateForBackend = inputDate => {
    if (!inputDate) return '';

    // Handle DD/MM/YYYY format manually
    if (typeof inputDate === 'string' && inputDate.includes('/')) {
      const [day, month, year] = inputDate.split('/');
      return `${year}-${month}-${day}`; // ✅ Convert to YYYY-MM-DD
    }

    const date = new Date(inputDate);
    if (isNaN(date)) return '';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  const formattedDate = formatDateForBackend(selectedDate);

  const expDisData = formatDateForBackend(tripDetails?.expectedDispatchDate);

  // Convert backend time string into a Date and add 1 hour
  const initialDate = new Date();
  initialDate.setHours(initialDate.getHours() + 1);

  const [open, setOpen] = useState(false);
  const [time, setTime] = useState(initialDate);

  const formatTimeForBackend = dateObj => {
    console.log('dateObj', dateObj);

    if (!(dateObj instanceof Date) || isNaN(dateObj)) return '';
    const hours = dateObj.getHours().toString().padStart(2, '0');
    const minutes = dateObj.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };
  const formattedTime = formatTimeForBackend(time);

  console.log('time for backend', formattedTime);

  // --- Utility function ---
  const formatDate = dateData => {
    if (!dateData) return '';

    // Convert "DD/MM/YYYY" → "YYYY-MM-DD"
    const toISO = dateStr => {
      if (!dateStr) return '';

      if (dateStr.includes('/')) {
        const [day, month, year] = dateStr.split('/');
        return `${year}-${month}-${day}`; // ✅ ISO format
      }

      return dateStr; // already ISO or unknown format
    };

    try {
      // ✅ Case 1: Object input with start & end dates
      if (typeof dateData === 'object' && dateData.startDate) {
        const startDate = new Date(toISO(dateData.startDate));
        const endDate = dateData.endDate
          ? new Date(toISO(dateData.endDate))
          : null;

        if (isNaN(startDate)) return '';

        const startFormatted = startDate.toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        });

        if (endDate && !isNaN(endDate)) {
          const endFormatted = endDate.toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
          });
          return `${startFormatted} - ${endFormatted}`;
        }

        return startFormatted;
      }

      // ✅ Case 2: String input
      if (typeof dateData === 'string') {
        let normalized = toISO(dateData);
        let start, end;

        if (normalized.includes(' to ')) {
          [start, end] = normalized.split(' to ').map(s => toISO(s.trim()));
        } else if (dateData.includes(' - ')) {
          [start, end] = dateData.split(' - ').map(s => toISO(s.trim()));
        }

        if (start && end) {
          const startDate = new Date(start);
          const endDate = new Date(end);

          if (isNaN(startDate) || isNaN(endDate)) return '';

          const startFormatted = startDate.toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
          });
          const endFormatted = endDate.toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
          });

          return `${startFormatted} - ${endFormatted}`;
        }

        // ✅ Single date fallback
        const singleDate = new Date(toISO(dateData));
        if (isNaN(singleDate)) return '';

        return singleDate.toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        });
      }

      return '';
    } catch (err) {
      console.warn('formatDate error:', err);
      return '';
    }
  };

  const handleClose = () => {
    dismiss();
  };

  return (
    <>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}>
        <ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollViewContent}
          keyboardShouldPersistTaps="handled">
          {title?.toLowerCase() !== 'view details' ? (
            <Formik
              enableReinitialize={true}
              initialValues={{
                ...tripDetails,
              }}
              validationSchema={validationSchema}
              onSubmit={values => {
                // if (SingleOrderDetails?.tripDetails?.length > 0) {
                //   handleUpdateTrip(values);
                // } else {
                //   handleAddTrip(values);
                // }

                if (
                  SingleOrderDetails?.tripDetails?.length > 0 &&
                  SingleOrderDetails?.tripDetails[0]?.vehicleNumber &&
                  SingleOrderDetails?.tripDetails[0]?.driverContactNumber
                ) {
                  console.log('Updating trip');
                  handleUpdateTrip(values);
                } else {
                  console.log('Adding trip');
                  handleAddTrip(values);
                }
              }}>
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                values,
                errors,
                touched,
                setFieldValue,
              }) => (
                <>
                  <View
                    style={{
                      borderBottomWidth: 1.5,
                      borderBottomColor: '#E5E5E5',
                      paddingHorizontal: 20,
                    }}>
                    <Text allowFontScaling={false} style={styles.title}>
                      {title}
                    </Text>
                  </View>

                  <View style={styles.container}>
                    {/* <Text style={styles.title}>{title}</Text> */}

                    <View>
                      <Text allowFontScaling={false} style={styles.label}>
                        {' '}
                        Delivery Type
                      </Text>
                      <View style={styles.deliveryTypeContainer}>
                        {/*  Self */}
                        <TouchableOpacity
                          style={[
                            styles.button,
                            values.deliveryType === 'Self' &&
                              styles.activeButton,
                          ]}
                          onPress={() => {
                            setFieldValue('deliveryType', 'Self');
                            setFieldValue('expectedDispatchDate', '');
                            setFieldValue('pickupDate', '');
                            setFieldValue('requestedDispatchDate', '');
                          }}>
                          <View
                            style={[
                              styles.radioCircle,
                              {
                                borderColor:
                                  values.deliveryType === 'Self'
                                    ? '#00796b'
                                    : '#b3b6b6',
                              },
                            ]}>
                            {values.deliveryType === 'Self' && (
                              <View style={styles.selectedRb} />
                            )}
                          </View>
                          <Text
                            allowFontScaling={false}
                            style={[
                              styles.buttonText,
                              values.deliveryType === 'Self',
                            ]}>
                            Self
                          </Text>
                        </TouchableOpacity>

                        {/*  ServCrustLogistics */}
                        <TouchableOpacity
                          disabled={isLogisticsRequested}
                          style={[
                            styles.button,
                            values.deliveryType === 'ServCrustLogistics',
                          ]}
                          onPress={() => {
                            setFieldValue('deliveryType', 'ServCrustLogistics');
                            setFieldValue('driverName', '');
                            setFieldValue('driverContactNumber', '');
                            setFieldValue('vehicleNumber', '');
                          }}>
                          <View
                            style={[
                              styles.radioCircle,
                              {
                                borderColor:
                                  values.deliveryType === 'ServCrustLogistics'
                                    ? '#00796b'
                                    : '#b3b6b6',
                              },
                            ]}>
                            {values.deliveryType === 'ServCrustLogistics' && (
                              <View style={styles.selectedRb} />
                            )}
                          </View>
                          <Text
                            allowFontScaling={false}
                            style={[
                              styles.buttonText,
                              {
                                color: isLogisticsRequested
                                  ? '#818581ff'
                                  : 'black',
                                fontWeight: isLogisticsRequested
                                  ? '300'
                                  : '500',
                              },
                              values.deliveryType === 'ServCrustLogistics',
                            ]}>
                            ServCrustLogistics
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                    {/* <Text
                    style={{fontSize: 16, fontWeight: '900', marginBottom: 10}}>
                    {SingleOrderDetails?.id}
                  </Text> */}

                    {values.deliveryType === 'Self' ? (
                      <View>
                        <View style={{marginVertical: 0}}>
                          <Text allowFontScaling={false} style={styles.label}>
                            Order ID
                          </Text>
                          <View
                            style={[styles.input, {justifyContent: 'center'}]}>
                            <Text allowFontScaling={false}>
                              {SingleOrderDetails?.id || 'N/A'}
                            </Text>
                          </View>
                        </View>

                        {/* Tyre Type Display (Read-only) */}
                        {GetVehicles?.length > 0 ? (
                          <>
                            <Text style={styles.label}>Tyre Type</Text>
                            <TextInput
                              placeholder="Tyre Type"
                              placeholderTextColor="#C0C0C0"
                              value={displayTyreType}
                              editable={false}
                              style={styles.input}
                            />
                          </>
                        ) : null}

                        {/* Vehicle Selection Dropdown */}
                        <Text style={styles.label}>Select Vehicle</Text>

                        <Dropdown
                          style={[
                            styles.dropdown,
                            touched.vehicleNumber &&
                              errors.vehicleNumber &&
                              styles.inputError,
                          ]}
                          placeholderStyle={{fontSize: 16}}
                          selectedTextStyle={{fontSize: 16}}
                          inputSearchStyle={{fontSize: 16}}
                          data={
                            tripDetails?.head === 'Edit Trip'
                              ? [
                                  ...filteredVehicles,
                                  {vehicleNo: tripDetails?.vehicleNumber},
                                ]
                              : filteredVehicles
                          }
                          search
                          maxHeight={200}
                          labelField="vehicleNo"
                          valueField="vehicleNo"
                          placeholder="Select Vehicle"
                          searchPlaceholder="Search..."
                          value={values.vehicleNumber}
                          onChange={item => {
                            setFieldValue('vehicleNumber', item.vehicleNo);
                            setTripDetails({
                              ...tripDetails,
                              vehicleNumber: item.vehicleNo,
                              vehicleId: item?.id,
                            });
                          }}
                        />

                        {/* <Dropdown
                          style={[
                            styles.dropdown,
                            touched.vehicleNumber &&
                              errors.vehicleNumber &&
                              styles.inputError,
                          ]}
                          placeholderStyle={{fontSize: 16}}
                          selectedTextStyle={{fontSize: 16}}
                          inputSearchStyle={{fontSize: 16}}
                          data={[
                            ...filteredVehicles,
                            {vehicleNo: tripDetails?.vehicleNumber},
                          ]}
                          search
                          maxHeight={200}
                          labelField="vehicleNo"
                          valueField="vehicleNo"
                          placeholder={
                            tripDetails?.vehicleNumber !== ' '
                              ? tripDetails?.vehicleNumber
                              : 'Select Vehicle'
                          }
                          searchPlaceholder="Search..."
                          placeholderTextColor={'#ce2610ff'}
                          value={values.vehicleNumber}
                          onChange={item => {
                            setFieldValue('vehicleNumber', item.vehicleNo);
                            setTripDetails({
                              ...tripDetails,
                              vehicleNumber: item.vehicleNo,
                              vehicleId: item?.id,
                            });
                          }}
                        /> */}

                        {touched.vehicleNumber && errors.vehicleNumber && (
                          <Text style={styles.error}>
                            {errors.vehicleNumber}
                          </Text>
                        )}
                        {filteredVehicles?.length === 0 && (
                          <Text style={styles.error}>
                            No Vehicles present at this moment
                          </Text>
                        )}

                        {/* Delivery Charge */}
                        <Text style={styles.label}>Delivery Charge</Text>
                        <TextInput
                          placeholder="Delivery Charge"
                          placeholderTextColor="#C0C0C0"
                          keyboardType="numeric"
                          value={tripDetails?.deliveryCharges + ''}
                          onChangeText={handleChange('deliveryCharge')}
                          onBlur={handleBlur('deliveryCharge')}
                          editable={false}
                          style={styles.input}
                        />

                        {/* Driver Name */}
                        <Text style={styles.label}>Driver Name</Text>
                        <TextInput
                          ref={driverNameRef}
                          placeholder="Driver Name"
                          placeholderTextColor="#C0C0C0"
                          value={values.driverName}
                          onChangeText={handleChange('driverName')}
                          onBlur={handleBlur('driverName')}
                          onFocus={() => handleInputFocus(driverNameRef)}
                          style={[
                            styles.input,
                            touched.driverName &&
                              errors.driverName &&
                              styles.inputError,
                          ]}
                        />
                        {touched.driverName && errors.driverName && (
                          <Text style={styles.error}>{errors.driverName}</Text>
                        )}

                        {/* Driver Number */}
                        <Text style={styles.label}>Driver Number</Text>
                        <TextInput
                          ref={driverPhoneRef}
                          placeholder="Driver Number"
                          placeholderTextColor="#C0C0C0"
                          keyboardType="phone-pad"
                          value={values.driverContactNumber}
                          maxLength={10} // Ensures the input doesn't exceed 10 digits
                          onFocus={() => handleInputFocus(driverPhoneRef)}
                          onChangeText={text => {
                            // Allow only numbers and limit to 10 characters
                            const filteredText = text
                              .replace(/[^0-9]/g, '')
                              .slice(0, 10);
                            handleChange('driverContactNumber')(filteredText);

                            if (filteredText.length === 10) {
                              checkDriverStatus(filteredText); // Only check status when 10 digits are entered
                            } else {
                              setDriverStatusMessage('');
                              setDriverStatusType('');
                            }
                          }}
                          onBlur={handleBlur('driverContactNumber')}
                          style={[
                            styles.input,
                            touched.driverContactNumber &&
                              errors.driverContactNumber &&
                              styles.inputError,
                            driverStatusType === 'error' && styles.inputError,
                            driverStatusType === 'success' &&
                              styles.inputSuccess,
                          ]}
                        />
                        {touched.driverContactNumber &&
                          errors.driverContactNumber && (
                            <Text style={styles.error}>
                              {errors.driverContactNumber}
                            </Text>
                          )}

                        {loading ? (
                          <ActivityIndicator
                            style={styles.statusIndicator}
                            size="small"
                            color="#0000ff"
                          />
                        ) : (
                          driverStatusMessage && (
                            <Text
                              style={[
                                styles.driverStatus,
                                {
                                  color:
                                    driverStatusType === 'error'
                                      ? '#FF3B30'
                                      : '#34C759',
                                },
                              ]}>
                              {driverStatusMessage}
                            </Text>
                          )
                        )}
                      </View>
                    ) : (
                      <View>
                        <View style={{marginVertical: 10}}>
                          <Text allowFontScaling={false} style={styles.label}>
                            Expected Dispatch Date
                          </Text>
                          <View
                            style={[
                              styles.inputDate,
                              {
                                justifyContent: 'space-between',
                                flexDirection: 'row',
                              },
                            ]}>
                            <Text allowFontScaling={false}>
                              {formatDate(expDisData)}
                            </Text>
                            {/* <TouchableOpacity>
                            <SvgUri
                              uri={
                                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Calendar.svg'
                              }
                              height={16}
                              width={16}
                            />
                          </TouchableOpacity> */}
                          </View>
                        </View>
                        {/* Requested Pick Up Date */}
                        <View style={{marginVertical: 10}}>
                          <Text allowFontScaling={false} style={styles.label}>
                            Requested Pick Up Date
                          </Text>
                          <View
                            style={[
                              styles.inputDate,
                              {
                                justifyContent: 'space-between',
                                flexDirection: 'row',
                              },
                            ]}>
                            <Text
                              allowFontScaling={false}
                              style={{
                                color: selectedDate ? 'black' : '#15037aff',
                              }}>
                              {formatDate(selectedDate || tempRange.startDate)}
                            </Text>

                            <TouchableOpacity
                              onPress={() => setCalenderVisible(true)}
                              style={{
                                // backgroundColor: 'red',
                                paddingVertical: 10,
                                paddingLeft: 35,
                              }}>
                              <SvgUri
                                uri={
                                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Calendar.svg'
                                }
                                height={22}
                                width={22}
                              />
                            </TouchableOpacity>
                          </View>
                        </View>
                        {/* Requested Pick Up Time */}
                        <View style={{marginVertical: 10}}>
                          <Text allowFontScaling={false} style={styles.label}>
                            Requested Pick Up Time
                          </Text>
                          <View
                            style={[
                              styles.inputDate,
                              {
                                justifyContent: 'space-between',
                                flexDirection: 'row',
                              },
                            ]}>
                            <Text
                              allowFontScaling={false}
                              style={{color: '#0a0a0aff'}}>
                              {time.toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: true,
                              })}
                            </Text>
                            <TouchableOpacity
                              onPress={() => setOpen(true)}
                              style={{
                                paddingVertical: 10,
                                paddingLeft: 35,
                              }}>
                              <SvgUri
                                uri={
                                  'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/clock-4.svg'
                                }
                                height={22}
                                width={22}
                              />
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    )}

                    {/* <View style={styles.buttonContainer}>
                    {SingleOrderDetails?.tripDetails?.length > 0 ? (
                      <Button
                        bgColor={'#1FBF21'}
                        height={60}
                        width={SCREEN_WIDTH / 1.2}
                        onPress={handleSubmit}
                        disabled={load || driverStatusType === 'error'}>
                        {load ? (
                          <ActivityIndicator size={24} color={'#fff'} />
                        ) : (
                          <Text style={styles.buttonText}>Update Trip</Text>
                        )}
                      </Button>
                    ) : (
                      <Button
                        bgColor={'#1FBF21'}
                        height={60}
                        width={SCREEN_WIDTH / 1.2}
                        onPress={handleSubmit}
                        disabled={load || driverStatusType === 'error'}>
                        {load ? (
                          <ActivityIndicator size={24} color={'#fff'} />
                        ) : (
                          <Text style={styles.buttonText}>Confirm</Text>
                        )}
                      </Button>
                    )}
                  </View>
 */}

                    <View style={styles.buttonContainer}>
                      <Button
                        bgColor={'#FFFFFF'}
                        borderWidth={1.2}
                        borderColor={'#D1D5DB'}
                        borderRadius={6}
                        height={60}
                        width={SCREEN_WIDTH / 2.5}
                        onPress={handleClose}
                        disabled={load}>
                        <Text
                          allowFontScaling={false}
                          style={[styles.buttonTextConfirm, {color: 'black'}]}>
                          Close
                        </Text>
                      </Button>

                      <Button
                        bgColor={'#17897E'}
                        borderWidth={1.2}
                        borderColor={'#D1D5DB'}
                        borderRadius={6}
                        height={60}
                        width={SCREEN_WIDTH / 2.5}
                        onPress={handleSubmit}
                        disabled={load}>
                        {load ? (
                          <ActivityIndicator size={24} color={'#fff'} />
                        ) : (
                          <Text
                            allowFontScaling={false}
                            style={styles.buttonTextConfirm}>
                            Confirm
                          </Text>
                        )}
                      </Button>
                    </View>
                  </View>
                </>
              )}
            </Formik>
          ) : (
            <>
              <View
                style={{
                  borderBottomWidth: 1.5,
                  borderBottomColor: '#E5E5E5',
                  paddingHorizontal: 20,
                }}>
                <Text allowFontScaling={false} style={styles.title}>
                  {title}
                </Text>
              </View>

              <View style={styles.container}>
                {/* Order ID */}
                <TouchableOpacity
                  disabled={true}
                  style={[
                    styles.button,
                    {
                      marginVertical: 10,
                      borderColor: '#17897E',
                      borderWidth: 1.5,
                      borderRadius: 10,
                      height: 50,
                      paddingBottom: 0,
                      paddingHorizontal: 5,
                    },
                  ]}>
                  <View style={[styles.radioCircle]}>
                    <View style={styles.selectedRb} />
                  </View>
                  <Text allowFontScaling={false} style={[styles.buttonText]}>
                    ServCrustLogistics
                  </Text>
                </TouchableOpacity>
                <View style={{marginVertical: 0}}>
                  <Text style={styles.label}>Order ID</Text>
                  <View style={[styles.input, {justifyContent: 'center'}]}>
                    <Text>{SingleOrderDetails?.id || 'N/A'}</Text>
                  </View>
                </View>

                {/* Tyre Type */}
                {GetVehicles?.length > 0 && (
                  <View style={{marginVertical: 0}}>
                    <Text style={styles.label}>Tyre Type</Text>
                    <View style={[styles.input, {justifyContent: 'center'}]}>
                      <Text>{displayTyreType || 'N/A'}</Text>
                    </View>
                  </View>
                )}

                {/* Vehicle Number */}
                <View style={{marginVertical: 0}}>
                  <Text style={styles.label}>Vehicle Number</Text>
                  <View style={[styles.input, {justifyContent: 'center'}]}>
                    <Text>
                      {SingleOrderDetails?.tripDetails?.[0]?.vehicleNumber ||
                        'N/A'}
                    </Text>
                  </View>
                </View>

                {/* Delivery Charge */}

                {/*                 
                <View style={{marginVertical: 10}}>
                  <Text style={styles.label}>Delivery Charge</Text>
                  <View style={[styles.input, {justifyContent: 'center'}]}>
                    <Text>
                      {SingleOrderDetails?.tripDetails?.[0]?.deliveryCharge ||
                        'N/A'}
                    </Text>
                  </View>
                </View> */}

                {/* Driver Name */}

                <View style={{marginVertical: 0}}>
                  <Text style={styles.label}>Driver Name</Text>
                  <View style={[styles.input, {justifyContent: 'center'}]}>
                    <Text>
                      {SingleOrderDetails?.tripDetails?.[0]?.driverName ||
                        'N/A'}
                    </Text>
                  </View>
                </View>

                {/* Driver Phone */}
                <View style={{marginVertical: 0}}>
                  <Text style={styles.label}>Driver Contact Number</Text>
                  <View style={[styles.input, {justifyContent: 'center'}]}>
                    <Text>
                      {SingleOrderDetails?.tripDetails?.[0]
                        ?.driverContactNumber || 'N/A'}
                    </Text>
                  </View>
                </View>
                {/* <View style={styles.buttonContainer}> */}
                <View style={{justifyContent: 'center', alignItems: 'center'}}>
                  <Button
                    bgColor={'#FFFFFF'}
                    borderWidth={1.2}
                    borderColor={'#D1D5DB'}
                    borderRadius={6}
                    height={50}
                    width={SCREEN_WIDTH / 1.5}
                    onPress={handleClose}
                    disabled={load}>
                    <Text
                      allowFontScaling={false}
                      style={[styles.buttonTextConfirm, {color: 'black'}]}>
                      Close
                    </Text>
                  </Button>
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Success Modal */}
      {/* <SuccessBottomSheet ref={SuccessBottomSheetRef}>
        <SuccessPage
          title={isUpdateMode ? 'Trip has been updated !!' : 'Trip added !!'}
          message={
            isUpdateMode
              ? 'Hurrah!! You have successfully updated  Trip'
              : 'Hurrah!! You have successfully added Trip'
          }
          iconUri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirmed%20order.svg'
          }
        />
      </SuccessBottomSheet> */}

      {/* failed Modal */}
      {/* <SuccessBottomSheet ref={FailedBottomSheetRef}>
        <SuccessPage
          title={
            isUpdateMode ? 'Failed to update Trip!' : 'Failed to add Trip !'
          }
          message={
            isUpdateMode
              ? 'Failed to update the trip details'
              : 'Failed to added a new trip'
          }
          iconUri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/cancel_popup.svg'
          }
        />
      </SuccessBottomSheet> */}

      {/* Success Modal */}
      <SuccessBottomSheet ref={SuccessBottomSheetRef}>
        <SuccessPage
          title={
            tripAction === 'thirdParty'
              ? 'Request Sent to Third Party Logistics!'
              : tripAction === 'update'
              ? 'Trip has been updated !!'
              : 'Trip added !!'
          }
          message={
            tripAction === 'thirdParty'
              ? `Your request has been sent to third party logistics and is scheduled for pickup at ${formattedTime}.`
              : tripAction === 'update'
              ? 'Hurrah!! You have successfully updated Trip'
              : 'Hurrah!! You have successfully added Trip'
          }
          iconUri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirmed%20order.svg'
          }
        />
      </SuccessBottomSheet>
      {/* failed Modal */}
      <SuccessBottomSheet ref={FailedBottomSheetRef}>
        <SuccessPage
          title={
            tripAction === 'thirdParty'
              ? 'Failed to Request Third Party Logistics!'
              : tripAction === 'update'
              ? 'Failed to update Trip!'
              : 'Failed to add Trip !'
          }
          message={
            tripAction === 'thirdParty'
              ? 'There was an error while requesting third party logistics. Please try again.'
              : tripAction === 'update'
              ? 'Failed to update the trip details'
              : 'Failed to add a new trip'
          }
          iconUri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/cancel_popup.svg'
          }
        />
      </SuccessBottomSheet>

      {/* Calendar Modal */}
      <CalendarModal
        isVisible={isCalenderVisible}
        onBackdropPress={() => setCalenderVisible(false)}>
        <CustomCalendar
          onDateSelect={range => setTempRange(range)}
          initialRange={tempRange} // ✅ now always valid
          showFutureOnly={true}
          backendDate={expDisData}
          mode="single"
        />

        <TouchableOpacity
          style={{
            marginTop: 10,
            backgroundColor: '#128C7E',
            padding: 10,
            borderRadius: 6,
          }}
          onPress={handleConfirm}>
          <Text
            allowFontScaling={false}
            style={{color: 'white', textAlign: 'center'}}>
            Confirm
          </Text>
        </TouchableOpacity>
      </CalendarModal>

      {/* Time Picker */}

      <DatePicker
        modal
        open={open}
        date={time} // ✅ always a Date object
        mode="time"
        theme="light" // ensures black text
        textColor="black" // explicitly set text color
        fadeToColor="lightgray" // background fade area (outside picker)
        androidVariant="iosClone" // makes it consistent across platforms
        onConfirm={date => {
          if (date instanceof Date && !isNaN(date)) setTime(date);
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingBottom: 150, // Add extra padding at the bottom
    flexGrow: 1,
  },
  container: {
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  dropdown: {
    height: 46,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 10,
    marginBottom: 10,
    backgroundColor: '#EFEFF4',
  },
  inputold: {
    height: 46,
    borderColor: '#ccc',
    color: '#000',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    backgroundColor: '#EFEFF4',
    marginBottom: 10,
    fontSize: 16,
  },

  input: {
    height: 44,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 12,
    // backgroundColor: '#EFEFF4',
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    fontSize: 16,
    color: '#1c1c1e',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  inputSuccess: {
    borderColor: '#34C759',
  },
  error: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: -8,
    marginBottom: 12,
    marginLeft: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '400',
    marginBottom: 5,
    marginTop: 4,
    color: '#4E4B66',
  },
  driverStatus: {
    fontSize: 14,
    marginTop: -8,
    marginBottom: 12,
    marginLeft: 4,
  },
  statusIndicator: {
    marginTop: -4,
    marginBottom: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignSelf: 'center',
    marginTop: 24,
    marginBottom: 70,
    width: SCREEN_WIDTH / 1.2,
  },

  buttonTextConfirm: {
    fontSize: 18,
    fontWeight: '500',
    color: '#fff',
    textAlign: 'center',
  },

  // added code

  deliveryTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
    // paddingVertical: 5,
    // borderWidth: 1,
    // borderColor: '#ccc',
    // borderRadius: 6,
    alignItems: 'center',
    backgroundColor: '#fff',
    flexDirection: 'row',
    paddingBottom: 10,
  },
  selectedButton: {
    borderColor: '#00a896',
    backgroundColor: '#e0f7f4',
  },
  buttonText: {
    // color: '#555',
    fontSize: 14,
    color: 'black',
    fontWeight: '500',
  },
  selectedButtonText: {
    color: '#00796b',
    fontWeight: '600',
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#b3b6b6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    // borderColor: '#00796b',
  },
  selectedRb: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00796b',
  },

  inputDate: {
    height: 44,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 12,
    // backgroundColor: '#c4c4ccff',
    backgroundColor: '#FFFFFF',

    fontSize: 16,
    color: '#1c1c1e',
    alignItems: 'center',
  },
});

export default AddTrip;
