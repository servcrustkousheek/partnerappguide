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
import {AddManualDcNumber} from '../../../../Redux/slices/SalesSlice';
import SuccessBottomSheet from '../../../../Components/SuccessBottomSheet';
import SuccessPage from '../../../../Components/SuccessPage';

function ManualDCNumber() {
  const {SingleOrderDetails, Quantity} = useSelector(state => state.Sale);
  const [errormsg, setErrormsg] = useState('');
  const [load, setLoad] = useState(false);
  const SuccessBottomSheetRef = useRef(null);
  const dispatch = useDispatch();

  // Dynamic validation schema based on qtyUnit
  // Dynamic validation schema based on qtyUnit
  // Dynamic validation schema based on qtyUnit
  const validationSchema = Yup.object().shape({
    manualDcNo: Yup.string().notRequired(), // Make manual DC number not required

    qtyDiff: Yup.number()
      .typeError('Differential Quantity must be a number')
      .notRequired() // Make it not required
      .test(
        'is-valid-range',
        `Differential Quantity must be between 0 and ${Quantity} ${
          SingleOrderDetails?.qtyUnit || ''
        }`,
        function (value) {
          // If value is not provided (undefined, null, empty string), it's valid
          if (value === undefined || value === null || value === '') {
            return true;
          }
          // If a value is provided, ensure it's between 0 and original quantity (inclusive)
          return value >= 0 && value <= Quantity;
        },
      ),
  });

  const handleAddManualDc = async values => {
    Keyboard.dismiss();
    setLoad(true);
    let body = {};

    // Make sure qtyDiff is a number if provided
    if (
      values?.qtyDiff !== undefined &&
      values?.qtyDiff !== null &&
      values?.qtyDiff !== ''
    ) {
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
      }
      //  else {
      //   console.log('Failed to confirm order',response,"4");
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

          {SingleOrderDetails?.qtyUnit === 'TON' && (
            <>
              <Text style={styles.inputHead}>
                Differential Quantity in Tons
              </Text>
              <Text style={styles.helperText}>
                Enter quantity between 0 and {Quantity}
                {SingleOrderDetails?.qtyUnit}. Minimum remaining quantity must
                be greater than 0.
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
                placeholder={`Max: ${Quantity} ${SingleOrderDetails?.qtyUnit}`}
              />
              {formik.touched.qtyDiff && formik.errors.qtyDiff && (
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
              <Text style={styles.inputHead}>Differential Quantity in CFT</Text>
              <Text style={styles.helperText}>
                Enter quantity between 0 and {Quantity}
                {SingleOrderDetails?.qtyUnit}. Minimum remaining quantity must
                be greater than 0.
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
                placeholder={`Max: ${Quantity} ${SingleOrderDetails?.qtyUnit}`}
              />
              {formik.touched.qtyDiff && formik.errors.qtyDiff && (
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
          navigateTo={'dispatchorders'}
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

export default ManualDCNumber;
