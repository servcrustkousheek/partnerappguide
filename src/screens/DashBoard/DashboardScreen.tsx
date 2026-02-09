import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Header from '../../components/Header';

export default function DashboardScreen() {
  return (
    <View style={{ flex: 1 }}>
      <Header colors={['#61C0AC', '#148B7E']}>
        <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>Dashboard</Text>
        <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>Dashboard</Text>
        <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>Dashboard</Text>
      </Header>
      <View style={styles.container}>
        <Text style={styles.text}>Dashboard Screen</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 22, fontWeight: '600' },
});
