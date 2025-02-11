import {View, Text, SafeAreaView,StyleSheet} from 'react-native';
import React from 'react';
import LinearGradient from 'react-native-linear-gradient';

const MasterBricks = () => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={['#FFFFFF','#FFBBAD']} style={styles.linear} >
    <View>
      <Text>MasterBricks</Text>
    </View>
    </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
   // backgroundColor: '#fff',
  },
  linear:{
    flex: 1,
  },
});
export default MasterBricks;
