import {View, Text, ActivityIndicator, StyleSheet} from 'react-native';
import React, {useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {InitializeCall} from '../Redux/slices/DashboardSlice';
import Card from './Card';
import {SvgUri} from 'react-native-svg';
import {SCREEN_WIDTH} from '../Utils/Dimensions';
import {useBottomSheetModal} from '@gorhom/bottom-sheet';

const CallButtons = () => {
  const {SingleOrderDetails} = useSelector(state => state.Sale);
  const [callLoad, setCallLoad] = useState(false);
  const dispatch = useDispatch();
  const {dismissAll} = useBottomSheetModal();

  const InitializeCallById = async () => {
    setCallLoad(true);
    try {
      const response = await dispatch(
        InitializeCall(
          `customersupport/agentToCustomerCalling/${SingleOrderDetails?.id}`,
          null,
          'default',
        ),
      );

      if (response?.status === 'SUCCESS') {
        setCallLoad(false);
        // const canOpen = await Linking.canOpenURL(
        //   `tel:${selected?.phoneNumber}`,
        // );
        // if (selected?.phoneNumber?.length === 13) {
        //   await Linking.openURL(`tel:${selected?.phoneNumber}`);
        // } else if (selected?.phoneNumber?.length === 12) {
        //   await Linking.openURL(`tel:+${selected?.phoneNumber}`);
        // } else if (selected?.phoneNumber?.length === 10) {
        //   await Linking.openURL(`tel:+91${selected?.phoneNumber}`);
        // }
        dismissAll();
      } else {
        console.log('Failed to confirm order');
        setCallLoad(false);
      }
    } catch (error) {
      setCallLoad(false);
    } finally {
      setCallLoad(false);
    }
  };

  return (
    <Card bgColor={'#1FBF21'} height={72} onPress={InitializeCallById} disabled={callLoad}>
      {callLoad ? (
        <ActivityIndicator size={24} color={'#fff'} />
      ) : (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
          }}>
          <Text style={styles.buttonText}>Call</Text>
          <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/call%20white.svg'
            }
            height={24}
            width={24}
          />
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 25,
  },
  innerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
  },
  largeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#242A37',
  },
  verticalLine: {
    width: 1,
    height: '60%',
    backgroundColor: '#ccc',
    marginHorizontal: 8,
  },
  productText: {
    fontSize: 16,
    color: '#333',
  },
  totalText: {
    fontSize: 18,
    fontWeight: '400',
  },
  priceText: {
    fontSize: 20,
    color: '#000000',
    fontWeight: '700',
  },
  totalContainer: {
    marginTop: 16,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 16,
    marginTop: 20,
  },
  buttonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '700',
  },
  cancelText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '700',
  },
  FilterContainer: {
    height: 40,
    width: SCREEN_WIDTH / 1.1,
    backgroundColor: '#E7E7E7',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    alignSelf: 'center',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C9C9C9',
    marginTop: 10,
  },
  container1: {
    padding: 10,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  fieldContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '400',
    marginBottom: 5,
    color: '#4E4B66',
  },
  datePicker: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#4E4B6659',
    borderRadius: 16,
    backgroundColor: '#EFEFF4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  input: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#4E4B6659',
    borderRadius: 16,
    backgroundColor: '#EFEFF4',
  },
  dropdown: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#4E4B6659',
    borderRadius: 16,
    backgroundColor: '#EFEFF4',
  },
  closeButton: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    alignItems: 'center',
    width: SCREEN_WIDTH / 1.2,
    alignSelf: 'center',
    borderWidth: 1,
  },
  ApplyButton: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#08776E',
    borderRadius: 8,
    alignItems: 'center',
    width: SCREEN_WIDTH / 1.2,
    alignSelf: 'center',
  },
  closeButtonText: text => ({
    color: text,
    fontSize: 16,
    fontWeight: '600',
  }),
});

export default CallButtons;
