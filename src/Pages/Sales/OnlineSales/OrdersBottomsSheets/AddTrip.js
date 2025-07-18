// import React, {useEffect, useRef, useState} from 'react';
// import {
//   View,
//   StyleSheet,
//   TextInput,
//   Text,
//   ActivityIndicator,
//   ScrollView,
// } from 'react-native';
// import {Formik} from 'formik';
// import * as Yup from 'yup';
// import {Dropdown} from 'react-native-element-dropdown';
// import {useDispatch, useSelector} from 'react-redux';
// import {GetDataRequest} from '../../../../Utils/APIKit';
// import Button from '../../../../Components/Button';
// import {SCREEN_WIDTH} from '../../../../Utils/Dimensions';
// import Toast from 'react-native-toast-message';
// import {
//   AddTripDetails,
//   UpdateTripDetails,
// } from '../../../../Redux/slices/SalesSlice';
// import SuccessBottomSheet from '../../../../Components/SuccessBottomSheet';
// import SuccessPage from '../../../../Components/SuccessPage';

// const validationSchema = Yup.object().shape({
//   vehicleNumber: Yup.string().required('Vehicle selection is required'),
//   driverName: Yup.string().required('Driver name is required'),
//   driverContactNumber: Yup.string()
//     .matches(/^[0-9]{10}$/, 'Must be a valid 10-digit number')
//     .required('Driver number is required'),
// });

// const AddTrip = ({title}) => {
//   const dispatch = useDispatch();
//   const {SingleOrderDetails, GetVehicles} = useSelector(state => state.Sale);
//   const [load, setLoad] = useState(false);
//   const SuccessBottomSheetRef = useRef(null);

//   const [tripDetails, setTripDetails] = useState({
//     orderId: SingleOrderDetails?.id,
//     deliveryCharges: SingleOrderDetails?.deliveryCharges,
//     companyId: SingleOrderDetails?.companyId,
//     branchId: SingleOrderDetails?.branchId,
//     quantityValue: SingleOrderDetails?.quantityValue,
//     driverName: SingleOrderDetails?.tripDetails[0]?.driverName || '',
//     driverContactNumber:
//       SingleOrderDetails?.tripDetails[0]?.driverContactNumber || '',
//     vehicleNumber: SingleOrderDetails?.tripDetails[0]?.vehicleNumber || '',
//   });

//   const [filteredVehicles, setFilteredVehicles] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [driverStatusMessage, setDriverStatusMessage] = useState('');
//   const [driverStatusType, setDriverStatusType] = useState('');

//   const Vehicles = GetVehicles?.filter(vhs => {
//     return (
//       Number(vhs?.shippableQty?.split('-')[0]) <= tripDetails?.quantityValue &&
//       Number(vhs?.shippableQty?.split('-')[1]) >= tripDetails?.quantityValue
//     );
//   });
//   console.log(Vehicles, 'kjkllkl');

//   useEffect(() => {
//     if (Vehicles?.length > 0) {
//       const filtered = Vehicles.filter(vehicle => {
//         if (vehicle.shippableQty && vehicle.shippableQty.includes('-')) {
//           const [minQty, maxQty] = vehicle.shippableQty.split('-').map(Number);
//           return (
//             vehicle.vehicleCategory === 'SHIPPING' &&
//             vehicle.vehicleStatus === 'ACTIVE' &&
//             tripDetails.quantityValue >= minQty && // Compare with minQty
//             tripDetails.quantityValue <= maxQty && // Compare with maxQty
//             vehicle.vehicleCapacityCft >= tripDetails.quantityValue
//           );
//         }
//         return false;
//       });
//       setFilteredVehicles(filtered);
//     }
//   }, []);
//   console.log(SingleOrderDetails, 'jhjkkj');

//   const checkDriverStatus = async phoneNumber => {
//     if (phoneNumber.length === 10) {
//       setLoading(true);
//       try {
//         const response = await GetDataRequest(
//           `tripDetails/checkDriverStatus/${phoneNumber}`,
//           null,
//           'default',
//         );

//         if (response && (response.status === 200 || response.status === 201)) {
//           const status = response.data;
//           let message = '';
//           let type = '';
//           console.log(status);

//           switch (status) {
//             case 'INACTIVE':
//               message = '⚠️ No active driver found with this number.';
//               type = 'error';
//               break;
//             case 'ONTRIP':
//               message = '🚧 Driver is currently on another trip.';
//               type = 'error';
//               break;

//             default:
//               message = '✅ Driver is available.';
//               type = 'success';
//           }

//           setDriverStatusMessage(message);
//           setDriverStatusType(type);
//         } else {
//           const errorMessage =
//             response?.data?.errorMessage || 'Unexpected error.';
//           Toast.show({type: 'error', text1: 'Error', text2: errorMessage});
//           setDriverStatusMessage(errorMessage);
//           setDriverStatusType('error');
//         }
//       } catch (error) {
//         const errorMessage = '⚠️ Unable to verify driver status.';
//         Toast.show({type: 'error', text1: 'Error', text2: errorMessage});
//         setDriverStatusMessage(errorMessage);
//         setDriverStatusType('error');
//       } finally {
//         setLoading(false);
//       }
//     } else {
//       setDriverStatusMessage('');
//       setDriverStatusType('');
//     }
//   };
//   const handleAddTrip = async values => {
//     setLoad(true);
//     try {
//       const response = await dispatch(
//         AddTripDetails(
//           'tripDetails/create',
//           {
//             orderId: tripDetails?.orderId,
//             vehicleNumber: values?.vehicleNumber,
//             deliveryCharges: tripDetails?.deliveryCharges,
//             driverName: values?.driverName,
//             driverContactNumber: values?.driverContactNumber,
//             companyId: tripDetails?.companyId,
//             branchId: tripDetails?.branchId,
//           },
//           'default',
//         ),
//       );

//       if (response?.status === 'SUCCESS') {
//         console.log('Order Confirmed Successfully:', response.data);
//         setLoad(false);
//         SuccessBottomSheetRef.current?.present();
//       } else {
//         console.log('Failed to confirm order');
//         setLoad(false);
//       }
//     } catch (error) {
//       console.error('Error confirming order:', error);
//       setLoad(false);
//     } finally {
//       setLoad(false);
//     }
//   };

//   const handleUpdateTrip = async values => {
//     setLoad(true);
//     try {
//       const response = await dispatch(
//         UpdateTripDetails(
//           `tripDetails/${SingleOrderDetails?.tripDetails[0]?.id}`,
//           {
//             ...SingleOrderDetails?.tripDetails[0],
//             vehicleNumber: values?.vehicleNumber,
//             driverName: values?.driverName,
//             driverContactNumber: values?.driverContactNumber,
//           },
//           'default',
//         ),
//       );

//       if (response?.status === 'SUCCESS') {
//         console.log('Order Confirmed Successfully:', response.data);
//         setLoad(false);
//         SuccessBottomSheetRef.current?.present();
//       } else {
//         console.log('Failed to confirm order');
//         setLoad(false);
//       }
//     } catch (error) {
//       console.error('Error confirming order:', error);
//       setLoad(false);
//     } finally {
//       setLoad(false);
//     }
//   };

//   return (
//     <>
//       <ScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={{paddingBottom: 20}}>
//         <Formik
//           initialValues={{
//             ...tripDetails,
//           }}
//           validationSchema={validationSchema}
//           onSubmit={values => {
//             if (SingleOrderDetails?.tripDetails?.length > 0) {
//               handleUpdateTrip(values);
//             } else {
//               handleAddTrip(values);
//             }
//           }}>
//           {({
//             handleChange,
//             handleBlur,
//             handleSubmit,
//             values,
//             errors,
//             touched,
//             setFieldValue,
//           }) => (
//             <>
//               <View style={styles.container}>
//                 <Text style={styles.title}>{title}</Text>

//                 {/* Vehicle Selection Dropdown */}
//                 <Text style={styles.label}>Select Vehicle</Text>
//                 <Dropdown
//                   style={styles.dropdown}
//                   placeholderStyle={{fontSize: 16}}
//                   selectedTextStyle={{fontSize: 16}}
//                   inputSearchStyle={{fontSize: 16}}
//                   data={
//                     tripDetails?.head === 'Edit Trip'
//                       ? [
//                           ...filteredVehicles,
//                           {vehicleNo: tripDetails?.vehicleNumber},
//                         ]
//                       : filteredVehicles
//                   }
//                   search
//                   maxHeight={200}
//                   labelField="vehicleNo"
//                   valueField="vehicleNo"
//                   placeholder="Select item"
//                   searchPlaceholder="Search..."
//                   value={values.vehicleNumber}
//                   onChange={item => {
//                     setFieldValue('vehicleNumber', item.vehicleNo);
//                     setTripDetails({
//                       ...tripDetails,
//                       vehicleNumber: item.vehicleNo,
//                       vehicleId: item?.id,
//                     });
//                   }}
//                 />
//                 {touched.vehicleNumber && errors.vehicleNumber && (
//                   <Text style={styles.error}>{errors.vehicleNumber}</Text>
//                 )}
//                 {filteredVehicles?.length === 0 && (
//                   <Text style={styles.error}>
//                     No Vehicles present at this moment
//                   </Text>
//                 )}

//                 {/* Delivery Charge */}
//                 <Text style={styles.label}>Delivery Charge</Text>
//                 <TextInput
//                   placeholder="Delivery Charge"
//                   keyboardType="numeric"
//                   value={tripDetails?.deliveryCharges + ''}
//                   onChangeText={handleChange('deliveryCharge')}
//                   onBlur={handleBlur('deliveryCharge')}
//                   editable={false}
//                   style={styles.input}
//                 />

//                 {/* Driver Name */}
//                 <Text style={styles.label}>Driver Name</Text>
//                 <TextInput
//                   placeholder="Driver Name"
//                   value={values.driverName}
//                   onChangeText={handleChange('driverName')}
//                   onBlur={handleBlur('driverName')}
//                   style={styles.input}
//                 />
//                 {touched.driverName && errors.driverName && (
//                   <Text style={styles.error}>{errors.driverName}</Text>
//                 )}

//                 {/* Driver Number */}
//                 <Text style={styles.label}>Driver Number</Text>
//                 <TextInput
//                   placeholder="Driver Number"
//                   keyboardType="phone-pad"
//                   value={values.driverContactNumber}
//                   maxLength={10} // Ensures the input doesn't exceed 10 digits
//                   onChangeText={text => {
//                     // Allow only numbers and limit to 10 characters
//                     const filteredText = text
//                       .replace(/[^0-9]/g, '')
//                       .slice(0, 10);
//                     handleChange('driverContactNumber')(filteredText);

//                     if (filteredText.length === 10) {
//                       checkDriverStatus(filteredText); // Only check status when 10 digits are entered
//                     }
//                   }}
//                   onBlur={handleBlur('driverContactNumber')}
//                   style={styles.input}
//                 />
//                 {touched.driverContactNumber && errors.driverContactNumber && (
//                   <Text style={styles.error}>{errors.driverContactNumber}</Text>
//                 )}

//                 {loading ? (
//                   <ActivityIndicator size="small" color="#0000ff" />
//                 ) : (
//                   driverStatusMessage && (
//                     <Text
//                       style={{
//                         color: driverStatusType === 'error' ? 'red' : 'green',
//                       }}>
//                       {driverStatusMessage}
//                     </Text>
//                   )
//                 )}

//                 <View style={{alignSelf: 'center', marginTop: 20}}>
//                   {SingleOrderDetails?.tripDetails?.length > 0 ? (
//                     <Button
//                       bgColor={'#1FBF21'}
//                       height={60}
//                       width={SCREEN_WIDTH / 1.2}
//                       onPress={handleSubmit}>
//                       {load ? (
//                         <ActivityIndicator size={24} color={'#fff'} />
//                       ) : (
//                         <Text style={styles.buttonText}>Update Trip</Text>
//                       )}
//                     </Button>
//                   ) : (
//                     <Button
//                       bgColor={'#1FBF21'}
//                       height={60}
//                       width={SCREEN_WIDTH / 1.2}
//                       onPress={handleSubmit}>
//                       {load ? (
//                         <ActivityIndicator size={24} color={'#fff'} />
//                       ) : (
//                         <Text style={styles.buttonText}>Add Trip</Text>
//                       )}
//                     </Button>
//                   )}
//                 </View>
//               </View>
//             </>
//           )}
//         </Formik>
//       </ScrollView>
//       {/* Success Modal */}
//       <SuccessBottomSheet ref={SuccessBottomSheetRef}>
//         <SuccessPage
//           title={
//             SingleOrderDetails?.tripDetails?.length > 0
//               ? 'Trip has been updated !!'
//               : 'Trip added !!'
//           }
//           message={
//             SingleOrderDetails?.tripDetails?.length > 0
//               ? 'Hurrah!! You have successfully updated  Trip'
//               : 'Hurrah!! You have successfully added Trip'
//           }
//           iconUri={
//             'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirmed%20order.svg'
//           }
//         />
//       </SuccessBottomSheet>
//     </>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     padding: 20,
//     backgroundColor: '#fff',
//   },
//   title: {
//     fontSize: 22,
//     fontWeight: 'bold',
//     marginBottom: 15,
//   },
//   dropdown: {
//     height: 46,
//     borderColor: '#ccc',
//     borderWidth: 1,
//     borderRadius: 20,
//     paddingHorizontal: 10,
//     marginBottom: 10,
//     backgroundColor: '#EFEFF4',
//   },
//   input: {
//     height: 46,
//     borderColor: '#ccc',
//     borderWidth: 1,
//     borderRadius: 20,
//     paddingHorizontal: 10,
//     backgroundColor: '#EFEFF4',
//     marginBottom: 10,
//     fontSize: 16,
//   },
//   error: {
//     color: 'red',
//     fontSize: 12,
//     marginBottom: 5,
//   },
//   label: {
//     fontSize: 14,
//     fontWeight: '400',
//     marginBottom: 5,
//     marginTop: 4,
//     color: '#4E4B66',
//   },
//   driverStatus: {
//     fontSize: 14,
//     color: 'blue',
//     marginTop: 5,
//   },
//   buttonText: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#fff',
//     textAlign: 'center',
//   },
// });

// export default AddTrip;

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
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {Dropdown} from 'react-native-element-dropdown';
import {useDispatch, useSelector} from 'react-redux';
import {GetDataRequest} from '../../../../Utils/APIKit';
import Button from '../../../../Components/Button';
import {SCREEN_WIDTH} from '../../../../Utils/Dimensions';
import Toast from 'react-native-toast-message';
import {
  AddTripDetails,
  UpdateTripDetails,
} from '../../../../Redux/slices/SalesSlice';
import SuccessBottomSheet from '../../../../Components/SuccessBottomSheet';
import SuccessPage from '../../../../Components/SuccessPage';

// Updated validation schema to match AddTripModal's validation logic
const validationSchema = Yup.object().shape({
  vehicleNumber: Yup.string().required('Vehicle selection is required'),
  driverName: Yup.string()
    .required('Driver name is required')
    .matches(/^[A-Za-z\s]+$/, 'Please enter only characters for driver name'),
  driverContactNumber: Yup.string()
    .matches(/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number')
    .required('Driver contact number is required'),
});

const AddTrip = ({title}) => {
  const dispatch = useDispatch();
  const {SingleOrderDetails, GetVehicles} = useSelector(state => state.Sale);
  const [load, setLoad] = useState(false);
  const SuccessBottomSheetRef = useRef(null);

  const [tripDetails, setTripDetails] = useState({
    orderId: SingleOrderDetails?.id,
    deliveryCharges: SingleOrderDetails?.deliveryCharges,
    companyId: SingleOrderDetails?.companyId,
    branchId: SingleOrderDetails?.branchId,
    quantityValue: SingleOrderDetails?.quantityValue,
    driverName: SingleOrderDetails?.tripDetails[0]?.driverName || '',
    driverContactNumber:
      SingleOrderDetails?.tripDetails[0]?.driverContactNumber || '',
    vehicleNumber: SingleOrderDetails?.tripDetails[0]?.vehicleNumber || '',
  });

  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [displayTyreType, setDisplayTyreType] = useState('');
  const [loading, setLoading] = useState(false);
  const [driverStatusMessage, setDriverStatusMessage] = useState('');
  const [driverStatusType, setDriverStatusType] = useState('');

  // Filter vehicles based on quantity value
  useEffect(() => {
    if (GetVehicles?.length > 0) {
console.log("vehicle drop down trip :", GetVehicles)

  // Set display tyre type from first vehicle
      const firstVehicleTyreType = GetVehicles[0]?.tyreTypeName || '';
      setDisplayTyreType(firstVehicleTyreType.charAt(0).toUpperCase() + firstVehicleTyreType.slice(1));
      
     // const filtered = GetVehicles.filter(vehicle => {
      //   if (vehicle.shippableQty && vehicle.shippableQty.includes('-')) {
      //     const [minQty, maxQty] = vehicle.shippableQty.split('-').map(Number);
      //     return (
      //       vehicle.vehicleCategory === 'SHIPPING' &&
      //       vehicle.vehicleStatus === 'ACTIVE' &&
      //       tripDetails.quantityValue >= minQty &&
      //       tripDetails.quantityValue <= maxQty &&
      //       vehicle.vehicleCapacityCft >= tripDetails.quantityValue
      //     );
      //   }
      //   return false;
      // });
      setFilteredVehicles(GetVehicles);
    }
  }, [GetVehicles, tripDetails.quantityValue]);

  // Improved driver status check with error handling from AddTripModal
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

          if (status === 'INACTIVE') {
            setDriverStatusMessage(
              'Driver not found with this mobile number. Please try a different number.',
            );
            setDriverStatusType('error');
          } else if (status === 'ONTRIP') {
            setDriverStatusMessage(
              'This driver is currently on another trip. Please select a different driver.',
            );
            setDriverStatusType('error');
          } else {
            setDriverStatusMessage('Driver available');
            setDriverStatusType('success');
          }
          return status;
        } else {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2:
              response?.data?.errorMessage || 'Unexpected response from server',
          });
          setDriverStatusMessage(
            response?.data?.errorMessage || 'Unexpected response from server',
          );
          setDriverStatusType('error');
        }
      } catch (error) {
        console.error('Driver status check error:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2:
            error.response?.data?.errorMessage ||
            'Unable to verify driver status. Please try again.',
        });
        setDriverStatusMessage(
          error.response?.data?.errorMessage ||
            'Unable to verify driver status. Please try again.',
        );
        setDriverStatusType('error');
      } finally {
        setLoading(false);
      }
    } else {
      setDriverStatusMessage('');
      setDriverStatusType('');
    }
  };

  // Validate and add trip - incorporating logic from AddTripModal
  const handleAddTrip = async values => {
    // First validate driver status if needed
    if (values.driverContactNumber.length === 10) {
      const driverStatus = await checkDriverStatus(values.driverContactNumber);
      if (driverStatusType === 'error') {
        // Don't proceed if driver status check failed
        return;
      }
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
      console.log('Response from AddTripDetails:', response);

      if (response?.status === 'SUCCESS') {
        console.log('Trip added successfully:', response.data);
        Toast.show({
          type: 'success',
          text1: 'Trip Added',
        });
        setLoad(false);
        SuccessBottomSheetRef.current?.present();
      } else {
        console.log('Failed to add trip');
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response?.error || 'Failed to add trip',
        });
        setLoad(false);
      }
    } catch (error) {
      console.error('Error adding trip:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2:
          error.response?.data?.errorMessage ||
          'An error occurred while adding the trip',
      });
      setLoad(false);
    }
  };

  // Update trip with validation
  const handleUpdateTrip = async values => {
    // Check driver status if phone number changed
    if (
      values.driverContactNumber !==
      SingleOrderDetails?.tripDetails[0]?.driverContactNumber
    ) {
      const driverStatus = await checkDriverStatus(values.driverContactNumber);
      if (driverStatusType === 'error') {
        // Don't proceed if driver status check failed
        return;
      }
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
      console.log("response of TRIP", response);

      if (response?.status === 'SUCCESS') {
        console.log('Trip updated successfully:', response.data);
        Toast.show({
          type: 'success',
          text1: 'Trip Updated',
        });
        console.log('Trip updated successfully:', response.data);
        setLoad(false);
        SuccessBottomSheetRef.current?.present();
      } else {
        console.log('Failed to update trip');
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response?.error || 'Failed to update trip',
        });
        setLoad(false);
      }
    } catch (error) {
      console.error('Error updating trip:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2:
          error.response?.data?.errorMessage ||
          'An error occurred while updating the trip',
      });
      setLoad(false);
    }
  };

  return (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 20}}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios'?'position':null} keyboardVerticalOffset={Platform.OS === 'ios'?200 : 0} >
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
                <Text style={styles.label}>Tyre Type</Text>
                <TextInput
                  placeholder="Tyre Type"
                  value={displayTyreType}
                  editable={false}
                  style={styles.input}
                />

                {/* Vehicle Selection Dropdown */}
                <Text style={styles.label}>Select Vehicle*</Text>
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
                  data={filteredVehicles}
                  search
                  maxHeight={300}
                  labelField="vehicleNo"
                  valueField="vehicleNo"
                  placeholder="Select vehicle"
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
                    No vehicles available for this quantity
                  </Text>
                )}

                {/* Delivery Charge */}
                <Text style={styles.label}>Delivery Charge*</Text>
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
                <Text style={styles.label}>Driver Name*</Text>
                <TextInput
                  placeholder="Enter driver name"
                  value={values.driverName}
                  onChangeText={handleChange('driverName')}
                  onBlur={handleBlur('driverName')}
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
                <Text style={styles.label}>Driver Phone Number*</Text>
                <TextInput
                  placeholder="Enter 10-digit phone number"
                  keyboardType="phone-pad"
                  value={values.driverContactNumber}
                  maxLength={10}
                  onChangeText={text => {
                    // Allow only numbers
                    const filteredText = text.replace(/[^0-9]/g, '');
                    handleChange('driverContactNumber')(filteredText);

                    if (filteredText.length === 10) {
                      checkDriverStatus(filteredText);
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

                {/* Order ID */}
                {/* <Text style={styles.label}>Order ID*</Text>
                <TextInput
                  placeholder="Order ID"
                  value={tripDetails?.orderId}
                  editable={false}
                  style={styles.input}
                /> */}

                <View style={styles.buttonContainer}>
                  <Button
                    bgColor={'#1FBF21'}
                    height={60}
                    width={SCREEN_WIDTH / 1.2}
                    onPress={handleSubmit}
                    disabled={load || driverStatusType === 'error'}>
                    {load ? (
                      <ActivityIndicator size={24} color={'#fff'} />
                    ) : (
                      <Text style={styles.buttonText}>
                        {SingleOrderDetails?.tripDetails?.length > 0
                          ? 'Confirm'
                          : 'Confirm'}
                      </Text>
                    )}
                  </Button>
                </View>
              </View>
            </>
          )}
        </Formik>
        </KeyboardAvoidingView>
      </ScrollView>

      {/* Success Modal */}
      <SuccessBottomSheet ref={SuccessBottomSheetRef}>
        <SuccessPage
          title={
            SingleOrderDetails?.tripDetails?.length > 0
              ? 'Trip has been updated!'
              : 'Trip added successfully!'
          }
          message={
            SingleOrderDetails?.tripDetails?.length > 0
              ? 'You have successfully updated the trip details'
              : 'You have successfully added a new trip'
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
    height: 54,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 12,
    marginBottom: 12,
    backgroundColor: '#EFEFF4',
  },
  input: {
    height: 54,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 12,
    backgroundColor: '#EFEFF4',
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
    fontWeight: '500',
    marginBottom: 6,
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
    marginTop: 24,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
});

export default AddTrip;
