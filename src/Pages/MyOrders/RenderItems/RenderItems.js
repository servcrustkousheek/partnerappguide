import {View, Text, StyleSheet} from 'react-native';
import React from 'react';
import Container from '../../../Components/Container';
import {SvgUri} from 'react-native-svg';
import {formatDateToDDMMYYYY} from '../../../Utils/FormatTime';

const statusColors = {
  PLACED: '#64C882',
  CONFIRMED: '#35AFFB',
  DISPATCHED: '#FF9F24',
  DELIVERED: '#4CD964',
  CANCELLEDBYADMIN: '#F4694C',
  CANCELLEDBYUSER: '#F4694C',
  CANCELLEDBYSERVCRUST: '#F4694C',
  CANCELLEDBYSYSTEM: '#F4694C',
  CANCELLEDBYCUSTOMER: '#F4694C',
  UNPAID: 'gray',
};

const RenderItems = props => {
  const {item, handleAddSingleItem} = props;

  console.log('item in render items', item);
  console.log('handleAddSingleItem in render items', handleAddSingleItem);

  const getStatusColor = status => statusColors[status] || '#35AFFB'; // Default color

  return (
    <View style={{alignSelf: 'center', marginTop: 6}}>
      <Container bgColor={'#FFFFFF'} onPress={() => handleAddSingleItem(item)}>
        <View style={styles.container}>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
            <View
              style={[
                styles.icon,
                {backgroundColor: getStatusColor(item?.orderStatus)},
              ]}>
              {item?.orderStatus === 'PLACED' ||
              item?.orderStatus === 'CONFIRMED' ? (
                <SvgUri
                  uri={
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Vehicles.svg'
                  }
                  style={{height: 26, width: 26}}
                />
              ) : (
                <SvgUri
                  uri={
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirm.svg'
                  }
                  style={{height: 26, width: 26}}
                />
              )}
            </View>
            <View>
              <Text style={styles.largeText}>{item?.id}</Text>
              <Text style={styles.smallText}>
                {formatDateToDDMMYYYY(`${item?.createdAt}`)}
              </Text>
              <Text style={styles.statusText}>{item?.orderStatus}</Text>
               <Text>{item?.customerType}</Text>
            </View>
          </View>
          <View>
            <SvgUri
              uri={
                'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Vector%20indicator.svg'
              }
              style={{height: 20, width: 20}}
            />
          </View>
        </View>
      </Container>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  largeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#00391B',
  },
  smallText: {
    fontSize: 10,
    color: '#00391B',
    fontWeight: '400',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '400',
    color: '#00391B',
  },
});

export default RenderItems;
