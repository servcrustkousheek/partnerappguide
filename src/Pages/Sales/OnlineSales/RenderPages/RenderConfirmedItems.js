import {View, Text, StyleSheet} from 'react-native';
import React from 'react';
import Container from '../../../../Components/Container';
import {SvgUri} from 'react-native-svg';
import {formatDateToDDMMYYYY} from '../../../../Utils/FormatTime';

const RenderConfirmedItems = props => {
  const {item, handleAddSingleItem} = props;

  // console.log('item to get in the render', item);
  // console.log('handleAddSingleItem', handleAddSingleItem);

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
                    'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Vehicles.svg'
                  }
                  style={{height: 26, width: 26}}
                />
              </View>
              <View>
                <Text allowFontScaling={false} style={styles.largeText}>
                  {item?.id}
                </Text>
                <Text allowFontScaling={false} style={styles.smallText}>
                  {formatDateToDDMMYYYY(`${item?.createdAt}`)}
                </Text>
                {item?.paymentMode === 'OTHERS' && (
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <SvgUri
                      uri={
                        'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Net%20banking.svg'
                      }
                      style={{height: 20, width: 20, marginTop: 5}}
                    />
                    <Text
                      allowFontScaling={false}
                      style={{fontSize: 10, fontWeight: '400'}}>
                      {' '}
                      Net Banking
                    </Text>
                  </View>
                )}
                {item?.paymentMode === 'UPI' && (
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <SvgUri
                      uri={
                        'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Upi.svg'
                      }
                      style={{height: 20, width: 20, marginTop: 5}}
                    />
                    <Text
                      allowFontScaling={false}
                      style={{fontSize: 10, fontWeight: '400'}}>
                      {' '}
                      UPI
                    </Text>
                  </View>
                )}
                {item?.paymentMode === 'PAYONDELIVERY' && (
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <SvgUri
                      uri={
                        'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/POD.svg'
                      }
                      style={{height: 20, width: 20, marginTop: 5}}
                    />
                    <Text
                      allowFontScaling={false}
                      style={{fontSize: 10, fontWeight: '400'}}>
                      {' '}
                      Pay on Delivery
                    </Text>
                  </View>
                )}
                <Text
                  allowFontScaling={false}
                  style={{fontSize: 10, color: 'red'}}>
                  * Expected Delivery Date:{' '}
                  <Text
                    allowFontScaling={false}
                    style={{fontSize: 10, color: 'red'}}>
                    {item?.expectedDispatchDateStr}
                  </Text>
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
    backgroundColor: '#35AFFB',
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

export default RenderConfirmedItems;
