import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Image,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';

const NoInternet = props => {
  const [refreshing, setRefreshing] = useState(false);
  const {setIsConnected} = props;

  const onRefresh = useCallback(async () => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected);
      setRefreshing(true);
    });
    return () => {
      unsubscribe();
      setRefreshing(false);
    };
  }, [refreshing]);

  return (
    <ScrollView
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <View style={styles.container}>
        <Text style={styles.logotext}>
          Seems like you are not connected to internet.{'\n'}
          {'\n'}Please connect to Internet.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 410,
    width: '92%',
    marginTop: 150,
    borderRadius: 20,
    alignSelf: 'center',
  },

  text1: {
    color: 'white',
  },
  text2: {
    color: '#4D31D7',
  },
  logo: {
    position: 'relative',
  },
  logotext: {
    position: 'absolute',
    top: 310,
    alignSelf: 'center',
    textAlign: 'center',
    paddingLeft: 60,
    paddingRight: 55,
    fontSize: 18,
    fontFamily: 'BalooBhai2-Bold',
    lineHeight: 22,
    color: '#1B1C1E',
  },
  background: {
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'absolute',
    top: 360,
    alignSelf: 'center',
    gap: 6,
  },
  scrollContainer: {
    flexDirection: 'row',
    marginVertical: 4,
  },
});

export default NoInternet;
