import React, {useRef, useState} from 'react';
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
import {SCREEN_WIDTH} from '../../../../Utils/Dimensions';
import {useDispatch, useSelector} from 'react-redux';
import {AddManualDcNumber} from '../../../../Redux/slices/BricksSalesSlice';
import SuccessBottomSheet from '../../../../Components/SuccessBottomSheet';
import SuccessPage from '../../../../Components/SuccessPage';

function ManualDCNumber() {
  const {SingleOrderDetails} = useSelector(state => state.Bricks);
  console.log(SingleOrderDetails);
   const [errormsg, setErrormsg] = useState('');
  const [load, setLoad] = useState(false);
  const SuccessBottomSheetRef = useRef(null);
  const dispatch = useDispatch();

  // Dynamic validation schema based on qtyUnit
  // Dynamic validation schema based on qtyUnit
  const validationSchema = Yup.object().shape({
    manualDcNo: Yup.string().notRequired(), // Make manual DC number not required
  
    qtyDiff: Yup.number()
      .typeError('Differential Quantity must be a number')
      .notRequired() // Make it not required
      .test(
        'is-valid-range',
        'Differential Quantity must be greater than 0',
        function(value) {
          // If value is not provided (undefined, null, empty string), it's valid
          if (value === undefined || value === null || value === '') {
            return true;
          }
          // If a value is provided, ensure it's between 0 and 6
          return value >= 0;
        }
      ),
  });
  const handleAddManualDc = async values => {
    Keyboard.dismiss();
    setLoad(true);
    let body = {};
    
    // Make sure qtyDiff is a number if provided
    if (values?.qtyDiff !== undefined && values?.qtyDiff !== null && values?.qtyDiff !== '') {
      body['qtyDiff'] = parseFloat(values.qtyDiff);
    }
    
    try {
      const response = await dispatch(
        AddManualDcNumber(
          '/orders',
          {
            ...SingleOrderDetails,
            id: SingleOrderDetails?.id,
            orderStatus: 'dispatched',
            transportOpted: SingleOrderDetails?.transportOpted,
            manualDcNo: values.manualDcNo || '',  // Send empty string if not provided
            ...body,
          },
          'default',
          setErrormsg
        ),
      );
  
      if (response?.status === 'SUCCESS') {
        console.log('Order Confirmed Successfully:', response.data);
        setLoad(false);
        SuccessBottomSheetRef.current?.present();
      }
      // } else {
      //   console.log('Failed to confirm order',response,"3");
      //   setLoad(false);
      // }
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
      qtyDiff: '',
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
          />
          {/* {formik.touched.manualDcNo && formik.errors.manualDcNo && (
            <Text
              style={{
                color: 'red',
                fontSize: 10,
                marginHorizontal: 18,
                marginTop: 4,
              }}>
              {formik.errors.manualDcNo}
            </Text>
          )} */}

          {(SingleOrderDetails?.qtyUnit === 'TON' && SingleOrderDetails?.modifiedAmount === 0) && (
            <>
              <Text style={styles.inputHead}>
                Differential Quantity in Tons
              </Text>
              <TextInput
                style={[
                  styles.textInput,
                  {borderColor: formik.errors.qtyDiff ? 'red' : '#DFDFDF'},
                ]}
                keyboardType='decimal-pad'
                value={formik.values.qtyDiff}
                onChangeText={formik.handleChange('qtyDiff')}
                onBlur={formik.handleBlur('qtyDiff')}
              />
              {formik.touched.qtyDiff && formik.errors.qtyDiff && (
                <Text
                  style={{
                    color: 'red',
                    fontSize: 10,
                    marginHorizontal: 18,
                    marginTop: 4,
                  }}>
                  {formik.errors.qtyDiff}
                </Text>
              )}
               {errormsg !== "" && (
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
            onPress={formik.handleSubmit}>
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
          navigateTo={'dispatchbricksorders'}
          paramName={'DISPATCHED'}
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

export default ManualDCNumber;
