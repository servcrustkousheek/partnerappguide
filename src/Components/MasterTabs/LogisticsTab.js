// LogisticsTab.js
import { View, Text, StyleSheet } from 'react-native';
import React from 'react';

const LogisticsTab = ({ branchId }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Logistics</Text>
      <Text>Branch ID: {branchId}</Text>
      {/* Add your logistics related components here */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
});

export default LogisticsTab;