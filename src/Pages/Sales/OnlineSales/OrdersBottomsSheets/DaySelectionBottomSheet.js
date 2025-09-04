import React, {useRef, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import {useDispatch, useSelector} from 'react-redux';
import {ConfirmOrder} from '../../../../Redux/slices/SalesSlice';
import SuccessModal from '../../../../Components/SuccessBottomSheet'; // Import the reusable modal
import {useBottomSheetModal} from '@gorhom/bottom-sheet';
import {useNavigation} from '@react-navigation/native';
import SuccessBottomSheet from '../../../../Components/SuccessBottomSheet';
import SuccessPage from '../../../../Components/SuccessPage';

const DateSelector = () => {
  const {SingleOrderDetails} = useSelector(state => state.Sale);
  const [selectedDate, setSelectedDate] = useState(
    moment().format('YYYY-MM-DD'),
  );
  const [selectedButton, setSelectedButton] = useState('today');
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();

  const SuccessBottomSheetRef = useRef(null);

  // Separate loading states for each button
  const [loading, setLoading] = useState({
    today: false,
    tomorrow: false,
    calendar: false,
  });

  const handleDateSelection = async type => {
    let date;

    if (type === 'today') {
      date = moment().format('YYYY-MM-DD');
    } else if (type === 'tomorrow') {
      date = moment().add(1, 'days').format('YYYY-MM-DD');
    }

    setLoading(prevState => ({...prevState, [type]: true})); // Start loading
    setSelectedDate(date);
    setSelectedButton(type);

    try {
      const response = await dispatch(
        ConfirmOrder(
          'orders',
          {
            ...SingleOrderDetails,
            orderStatus: 'CONFIRMED',
            expectedDispatchDate: date,
          },
          'default',
        ),
      );

      if (response?.status === 'SUCCESS') {
        SuccessBottomSheetRef?.current?.present();
      } else {
        console.log('Failed to confirm order');
      }
    } catch (error) {
      console.error('Error confirming order:', error);
    } finally {
      setLoading(prevState => ({...prevState, [type]: false}));
    }
  };

  const handleCalendarConfirm = async date => {
    const formattedDate = moment(date).format('YYYY-MM-DD');
    setLoading(prevState => ({...prevState, calendar: true})); // Start loading
    setSelectedDate(formattedDate);
    setSelectedButton('calendar');
    setOpen(false);

    try {
      const response = await dispatch(
        ConfirmOrder(
          '/orders',
          {
            ...SingleOrderDetails,
            orderStatus: 'CONFIRMED',
            expectedDispatchDate: formattedDate,
          },
          'default',
        ),
      );

      console.log("confirm button data :: ",response)
      if (response?.status === 'SUCCESS') {
        console.log('Order Confirmed Successfully:', response.data);

        SuccessBottomSheetRef?.current?.present();
      }
       else {
        console.log('Failed to confirm order');
      }
    } catch (error) {
      console.error('Error confirming order:', error);
    } finally {
      setLoading(prevState => ({...prevState, calendar: false})); // Stop loading
    }
  };

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.heading}>Select a Date:</Text>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.button,
              selectedButton === 'today' && styles.selectedButton,
            ]}
            onPress={() => handleDateSelection('today')}
            disabled={loading.today} // Disable button when loading
          >
            {loading.today ? (
              <ActivityIndicator size={24} color={'#fff'} />
            ) : (
              <Text
                style={[
                  styles.buttonText,
                  selectedButton === 'today' && styles.selectedText,
                ]}>
                Today
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              selectedButton === 'tomorrow' && styles.selectedButton,
            ]}
            onPress={() => handleDateSelection('tomorrow')}
            disabled={loading.tomorrow} // Disable button when loading
          >
            {loading.tomorrow ? (
              <ActivityIndicator size={24} color={'#fff'} />
            ) : (
              <Text
                style={[
                  styles.buttonText,
                  selectedButton === 'tomorrow' && styles.selectedText,
                ]}>
                Tomorrow
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              selectedButton === 'calendar' && styles.selectedButton,
            ]}
            onPress={() => setOpen(true)}
            disabled={loading.calendar} // Disable button when loading
          >
            {loading.calendar ? (
              <ActivityIndicator size={24} color={'#fff'} />
            ) : (
              <Text
                style={[
                  styles.buttonText,
                  selectedButton === 'calendar' && styles.selectedText,
                ]}>
                {selectedButton === 'calendar'
                  ? selectedDate
                  : 'Select from Calendar'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Calendar Picker */}
        <DatePicker
          modal
          open={open}
          date={new Date()}
          mode="date"
          onConfirm={date => handleCalendarConfirm(date)}
          onCancel={() => setOpen(false)}
        />
      </View>

      {/* Success Modal */}
      <SuccessBottomSheet ref={SuccessBottomSheetRef}>
        <SuccessPage
          title={'Confirmed order!!'}
          message={'Hurrah!! You have successfully confirmed order'}
          iconUri={
            'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirmed%20order.svg'
          }
          navigateTo={'confirmedorders'}
          paramName={'CONFIRMED'}
        />
      </SuccessBottomSheet>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'column',
    gap: 16,
    width: '100%',
    marginBottom: 20,
  },
  button: {
    padding: 20,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e0e0e0',
  },
  selectedButton: {
    backgroundColor: '#08776E',
  },
  buttonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  selectedText: {
    color: '#fff',
  },
});

export default DateSelector;
