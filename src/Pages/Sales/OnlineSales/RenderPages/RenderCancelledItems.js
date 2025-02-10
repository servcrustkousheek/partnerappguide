import {View, Text, StyleSheet} from 'react-native';
import React from 'react';
import Container from '../../../../Components/Container';
import {SvgUri} from 'react-native-svg';
import {formatDateToDDMMYYYY} from '../../../../Utils/FormatTime';
import BottomSheet from '../../../../Components/BottomSheet';

const RenderCancelledItems = props => {
  const {item, index, handleAddSingleItem} = props;

  return (
    <>
      <View style={{alignSelf: 'center', marginTop: 12}}>
        <Container
          bgColor={'#FFFFFF'}
          onPress={() => {
            handleAddSingleItem(item);
          }}>
          <View style={styles.container}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
              <View style={styles.icon}>
                <SvgUri
                  uri={
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Confirm.svg'
                  }
                  style={{height: 26, width: 26}}
                />
              </View>
              <View>
                <Text style={styles.largeText}>{item?.id}</Text>
                <Text style={styles.smallText}>
                  {formatDateToDDMMYYYY(`${item?.createdAt}`)}
                </Text>
                <Text style={{fontSize: 10, marginTop: 4, fontWeight: '300'}}>
                  {item?.orderStatus}
                </Text>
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
    </>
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
    backgroundColor: '#F4694C',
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
});

export default RenderCancelledItems;
