import { View, Text, SafeAreaView, StyleSheet } from 'react-native';
import React from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { SvgUri } from 'react-native-svg';

const SalesBricks = () => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={['#FFFFFF', '#FFBBAD']} style={styles.linear} >
        <View style={{ justifyContent: "center", alignItems: "center" }}>


          <SvgUri
            uri={
              'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/underconstruction.svg'
            }
          />

        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,

  },
  linear: {
    flex: 1,
  },
});
export default SalesBricks;