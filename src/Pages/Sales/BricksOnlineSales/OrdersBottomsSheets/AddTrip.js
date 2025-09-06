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

const validationSchema = Yup.object().shape({
  vehicleNumber: Yup.string().required('Vehicle selection is required'),
  driverName: Yup.string().required('Driver name is required'),
  driverContactNumber: Yup.string()
    .matches(/^[0-9]{10}$/, 'Must be a valid 10-digit number')
    .required('Driver number is required'),
});

const AddTrip = ({title}) => {
  const dispatch = useDispatch();
  const {SingleOrderDetails, GetVehicles} = useSelector(state => state.Bricks);
  const [load, setLoad] = useState(false);
  const SuccessBottomSheetRef = useRef(null);
  const scrollViewRef = useRef(null);
  const driverNameRef = useRef(null);
  const driverPhoneRef = useRef(null);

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
  });

  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [displayTyreType, setDisplayTyreType] = useState('');
  const [loading, setLoading] = useState(false);
  const [driverStatusMessage, setDriverStatusMessage] = useState('');
  const [driverStatusType, setDriverStatusType] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (GetVehicles?.length > 0) {
      console.log("vehicles List:bricks",GetVehicles);
      // Set display tyre type from first vehicle
      const firstVehicleTyreType = GetVehicles[0]?.tyreTypeName || '';
      setDisplayTyreType(firstVehicleTyreType.charAt(0).toUpperCase() + firstVehicleTyreType.slice(1));
      
      // const filtered = GetVehicles.filter(vehicle => {
      //   return (
      //     vehicle.vehicleCategory === 'SHIPPING' &&
      //     vehicle.vehicleStatus === 'ACTIVE'
      //   );
      // });
      setFilteredVehicles(GetVehicles);
    }
    
  }, []);

  // Keyboard event listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );

    return () => {
      keyboardDidHideListener?.remove();
      keyboardDidShowListener?.remove();
    };
  }, []);

  // Function to handle input focus and scroll to the field
  const handleInputFocus = (inputRef) => {
    setTimeout(() => {
      if (inputRef?.current && scrollViewRef?.current) {
        inputRef.current.measureInWindow((x, y, width, height) => {
          const screenHeight = Dimensions.get('window').height;
          const keyboardOffset = keyboardHeight > 0 ? keyboardHeight : 280; // Default keyboard height
          const targetY = Math.max(0, y + height - screenHeight + keyboardOffset + 50);
          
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
    if (values.driverContactNumber.length === 10 && driverStatusType === 'error') {
      // Don't proceed if driver status check failed
      return;
    }

    setLoad(true);
    try {
      const response = await dispatch(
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
          },
          'default',
        ),
      );

      if (response?.status === 'SUCCESS') {
        console.log('Order Confirmed Successfully:', response.data);
        Toast.show({
          type: 'success',
          text1: 'Trip Added',
        });
        setLoad(false);
        SuccessBottomSheetRef.current?.present();
      } else {
        console.log('Failed to confirm order');
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response?.error || 'Failed to add trip',
        });
        setLoad(false);
      }
    } catch (error) {
      console.error('Error confirming order:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2:
          error.response?.data?.errorMessage ||
          'An error occurred while adding the trip',
      });
      setLoad(false);
    } finally {
      setLoad(false);
    }
  };

  const handleUpdateTrip = async values => {
    // Check driver status if phone number changed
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
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response?.error || 'Failed to update trip',
        });
        setLoad(false);
      }
    } catch (error) {
      console.error('Error confirming order:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2:
          error.response?.data?.errorMessage ||
          'An error occurred while updating the trip',
      });
      setLoad(false);
    } finally {
      setLoad(false);
    }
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
          <Formik
            initialValues={{
              ...tripDetails,
            }}
            validationSchema={validationSchema}
            onSubmit={values => {
              if (SingleOrderDetails?.tripDetails?.length > 0) {
                handleUpdateTrip(values);
              } else {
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
                <View style={styles.container}>
                  <Text style={styles.title}>{title}</Text>
                  <Text
                    style={{fontSize: 16, fontWeight: '900', marginBottom: 10}}>
                    {SingleOrderDetails?.id}
                  </Text>

                  {/* Tyre Type Display (Read-only) */}
                  {GetVehicles?.length > 0 ? (
                    <>
                      <Text style={styles.label}>Tyre Type</Text>
                      <TextInput
                        placeholder="Tyre Type"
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
                    placeholder="Select item"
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
                  {touched.vehicleNumber && errors.vehicleNumber && (
                    <Text style={styles.error}>{errors.vehicleNumber}</Text>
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
                      driverStatusType === 'success' && styles.inputSuccess,
                    ]}
                  />
                  {touched.driverContactNumber && errors.driverContactNumber && (
                    <Text style={styles.error}>{errors.driverContactNumber}</Text>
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
                            color: driverStatusType === 'error' ? '#FF3B30' : '#34C759',
                          },
                        ]}>
                        {driverStatusMessage}
                      </Text>
                    )
                  )}

                  <View style={styles.buttonContainer}>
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
                </View>
              </>
            )}
          </Formik>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Success Modal */}
      <SuccessBottomSheet ref={SuccessBottomSheetRef}>
        <SuccessPage
          title={
            SingleOrderDetails?.tripDetails?.length > 0
              ? 'Trip has been updated !!'
              : 'Trip added !!'
          }
          message={
            SingleOrderDetails?.tripDetails?.length > 0
              ? 'Hurrah!! You have successfully updated  Trip'
              : 'Hurrah!! You have successfully added Trip'
          }
          iconUri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirmed%20order.svg'
          }
        />
      </SuccessBottomSheet>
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
    borderRadius: 20,
    paddingHorizontal: 10,
    marginBottom: 10,
    backgroundColor: '#EFEFF4',
  },
  input: {
    height: 46,
    borderColor: '#ccc',
    color:'#000',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    backgroundColor: '#EFEFF4',
    marginBottom: 10,
    fontSize: 16,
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
    alignSelf: 'center',
    marginTop: 20,
    marginBottom: 60, // Add extra margin at bottom
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
});

export default AddTrip;