import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  TextInput,
  TouchableWithoutFeedback,
  StyleSheet,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import {useFormik} from 'formik';
import * as Yup from 'yup';
import Toast from 'react-native-toast-message';
import {SCREEN_WIDTH} from '../../../Utils/Dimensions';
import {useDispatch, useSelector} from 'react-redux';
import {AddManualDcNumber} from '../../../Redux/slices/SalesSlice';
import SuccessBottomSheet from '../../../Components/SuccessBottomSheet';
import SuccessPage from '../../../Components/SuccessPage';

function ManualDCNumberAllOrders() {
    console.log("stone all orders manual dc :")
  const {SingleOrderDetails, Quantity} = useSelector(state => state.Sale);
  console.log(Quantity, 'sales');
  const [errormsg, setErrormsg] = useState('');
  const [load, setLoad] = useState(false);
  
  const SuccessBottomSheetRef = useRef(null);
  const dispatch = useDispatch();

  // Extract numeric value from qtyStr (e.g., "12.81 TON" -> 12.81)
  const extractNumericValue = (qtyStr) => {
    if (!qtyStr) return 0;
    const numericMatch = qtyStr.match(/^[\d.]+/);
    return numericMatch ? parseFloat(numericMatch[0]) : 0;
  };
  
  const orderedQtyValue = extractNumericValue(SingleOrderDetails.qtyStr);
  const minDispatchQty = orderedQtyValue; // Ordered quantity from SingleOrderDetails.qtyStr
  const value = orderedQtyValue + Quantity; // SingleOrderDetails.qtyStr + 2
const maxDispatchQty = (Math.floor(value * 100) / 100).toFixed(2);
  // Dynamic validation schema based on qtyUnit and available quantity
  const validationSchema = Yup.object().shape({
    manualDcNo: Yup.string().notRequired(), // Make manual DC number not required

    qtyDiff: Yup.number()
      .typeError('Dispatched Quantity must be a number')
      .notRequired() // Make it not required
      .test(
        'is-valid-range',
        `Dispatched Quantity must be between ${minDispatchQty} and ${maxDispatchQty} ${
          SingleOrderDetails?.qtyUnit || ''
        }`,
        function (value) {
          // If value is not provided (undefined, null, empty string), it's valid
          if (value === undefined || value === null || value === '') {
            return true;
          }
          // If value equals ordered quantity, it's valid (no change made)
          if (value === orderedQtyValue) {
            return true;
          }
          // If a value is provided, ensure it's between minDispatchQty and maxDispatchQty (inclusive)
          return value >= minDispatchQty && value <= maxDispatchQty;
        },
      ),
  });
  
  useEffect(()=>{
    console.log("single order data :: ",SingleOrderDetails)
  })

  const handleAddManualDc = async values => {
    Keyboard.dismiss();
    setLoad(true);
    let body = {};

    // Calculate the difference between dispatched and ordered quantity
    if (
      values?.qtyDiff !== undefined &&
      values?.qtyDiff !== null &&
      values?.qtyDiff !== ''
    ) {
      const dispatchedQty = parseFloat(values.qtyDiff);
      const differenceQty = dispatchedQty - orderedQtyValue;
      console.log("values?.qtyDiff",values?.qtyDiff,  "orderedQtyValue ",orderedQtyValue)
      body['qtyDiff'] = differenceQty; // Send the difference value (0 if no change, positive if more)
    } else {
      body['qtyDiff'] = 0; // Send 0 if no value provided
    }

    try {
      const response = await dispatch(
        AddManualDcNumber(
          'orders',
          {
            ...SingleOrderDetails,
            id: SingleOrderDetails?.id,
            orderStatus: 'dispatched',
            transportOpted: SingleOrderDetails?.transportOpted,
            manualDcNo: values.manualDcNo || '', // Send empty string if not provided
            ...body,
          },
          'default',
          setErrormsg,
        ),
      );

      if (response?.status === 'SUCCESS') {
        console.log('Order Confirmed Successfully:', response.data);
        setLoad(false);
        SuccessBottomSheetRef.current?.present();
      } else {
        console.log('Failed to confirm order', response, '2');
        setLoad(false);
      }
    } catch (error) {
      console.error('Error confirming order:', error);
      setLoad(false);
    } finally {
      setLoad(false);
    }
  };

  // Formik setup
  const formik = useFormik({
    initialValues: {
      manualDcNo: '',
      qtyDiff: orderedQtyValue.toString(), // Pre-fill with numeric value only
    },
    validationSchema,
    onSubmit: values => {
      // Handle form submission
      handleAddManualDc(values);
    },
  });

  return (
    <>
      <View
        style={{
          width: SCREEN_WIDTH * 0.9,
          backgroundColor: '#FFF',
          borderRadius: 12,
        }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
          <Text style={styles.title}>
            Are you sure to confirm the Dispatch?
          </Text>
        </View>
        <ScrollView style={styles.tcContainer}>
          <Text style={styles.inputHead}>Manual DC Number</Text>
          
          <TextInput
            style={[
              styles.textInput,
              {borderColor: formik.errors.manualDcNo ? 'red' : '#DFDFDF'},
            ]}
            value={formik.values.manualDcNo}
            onChangeText={formik.handleChange('manualDcNo')}
            onBlur={formik.handleBlur('manualDcNo')}
               placeholder='Enter DC Number'
            placeholderTextColor="#FFFFFF"
          />
           <Text style={styles.inputHead}>Ordered Quantity</Text>
  <View
  style={{
    height: 46,
    paddingHorizontal: 12,
     marginHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#D4D4D4',
    justifyContent: 'center', // vertical center
  
  }}
>
  <Text style={{ fontSize: 16, color: '#1c1c1e' }}>
    {orderedQtyValue}
  </Text>
</View>
          {SingleOrderDetails?.qtyUnit === 'TON' && (
            <>
              <Text style={styles.inputHead}>
                Dispatched Quantity
              </Text>
              <TextInput
                style={[
                  styles.textInput,
                  {borderColor: formik.errors.qtyDiff ? 'red' : '#DFDFDF'},
                ]}
                keyboardType="decimal-pad"
                value={formik.values.qtyDiff}
                onChangeText={formik.handleChange('qtyDiff')}
                onBlur={formik.handleBlur('qtyDiff')}
                placeholder={`Between: ${minDispatchQty} - ${Number(maxDispatchQty).toFixed(2)} ${SingleOrderDetails?.qtyUnit}`}
              />
             
              {formik.touched.qtyDiff && formik.errors.qtyDiff && parseFloat(formik.values.qtyDiff) !== orderedQtyValue && (
                <Text
                  style={{
                    color: 'red',
                    fontSize: 12,
                    marginHorizontal: 18,
                    marginTop: 4,
                  }}>
                  {formik.errors.qtyDiff}
                </Text>
              )}
              {errormsg !== '' && (
                <Text
                  style={{
                    color: 'red',
                    fontSize: 10,
                    marginHorizontal: 18,
                    marginTop: 4,
                  }}>
                  {errormsg?.response?.data?.errorMesssge}
                </Text>
              )}
            </>
          )}
          {SingleOrderDetails?.qtyUnit === 'CFT' && (
            <>
              <Text style={styles.inputHead}>Dispatched Quantity in CFT</Text>
              <TextInput
                style={[
                  styles.textInput,
                  {borderColor: formik.errors.qtyDiff ? 'red' : '#DFDFDF'},
                ]}
                keyboardType="decimal-pad"
                value={formik.values.qtyDiff}
                onChangeText={formik.handleChange('qtyDiff')}
                onBlur={formik.handleBlur('qtyDiff')}
                placeholder={`Between: ${minDispatchQty} - ${maxDispatchQty} ${SingleOrderDetails?.qtyUnit}`}
              />
              {formik.touched.qtyDiff && formik.errors.qtyDiff && parseFloat(formik.values.qtyDiff) !== orderedQtyValue && (
                <Text
                  style={{
                    color: 'red',
                    fontSize: 12,
                    marginHorizontal: 18,
                    marginTop: 4,
                  }}>
                  {formik.errors.qtyDiff}
                </Text>
              )}
              {errormsg !== '' && (
                <Text
                  style={{
                    color: 'red',
                    fontSize: 10,
                    marginHorizontal: 18,
                    marginTop: 4,
                  }}>
                  {errormsg?.response?.data?.errorMesssge}
                </Text>
              )}
            </>
          )}
        </ScrollView>

        <View style={{alignSelf: 'center'}}>
          <TouchableOpacity
            style={[styles.button, {backgroundColor: 'green'}]}
            onPress={formik.handleSubmit} disabled={load}>
            {load ? (
              <ActivityIndicator size={24} color={'white'} />
            ) : (
              <Text style={styles.buttonLabel}>Confirm</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <SuccessBottomSheet ref={SuccessBottomSheetRef}>
        <SuccessPage
          title={'Dispatched order !!'}
          message={'Hurrah!! You have successfully Dispatched order'}
          iconUri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirmed%20order.svg'
          }
        />
      </SuccessBottomSheet>
    </>
  );
}

const {width, height} = Dimensions.get('window');

const styles = {
  container: {},
  viewWrapper: {},
  title: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    color: '#1c1c1e',
    marginBottom: 16,
    marginLeft: 16,
  },
  tcContainer: {
    marginBottom: 15,
    maxHeight: height * 0.7,
  },
  inputHead: {
    width: width * 0.8,
    fontSize: 14,
    lineHeight: 20,
    marginHorizontal: 16,
    marginTop: 16,
    fontWeight: '500',
    color: '#1c1c1e',
  },
  helperText: {
    width: width * 0.8,
    fontSize: 12,
    lineHeight: 16,
    marginHorizontal: 16,
    marginTop: 4,
    color: '#666',
    fontStyle: 'italic',
  },
  rangeText: {
    width: width * 0.8,
    fontSize: 12,
    lineHeight: 16,
    marginHorizontal: 16,
    marginTop: 4,
    color: 'red',
    fontWeight: '500',
  },
  quantityInfoContainer: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
  },
  quantityInfoText: {
    fontSize: 13,
    color: '#333',
    marginBottom: 4,
    fontWeight: '500',
  },
  textInput: {
    height: 46,
    fontSize: 16,
    paddingHorizontal: 12,
    marginHorizontal: 16,
    borderRadius: 20,
    marginTop: 3,
    color: '#1c1c1e',
    backgroundColor: '#D4D4D4',
    borderWidth: 1,
  },
  button: {
    borderRadius: 16,
    padding: 10,
    width: width / 1.25,
    marginTop: 20,
  },
  buttonLabel: {
    fontSize: 16,
    color: '#FFF',
    alignSelf: 'center',
    fontWeight: '600',
  },
};

export default ManualDCNumberAllOrders;