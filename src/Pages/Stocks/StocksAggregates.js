import { View, Text, StyleSheet, Pressable } from 'react-native'
import React, { useState } from 'react'
import Card from '../../Components/Card'
import AddStocks from './AddStocks'
import Status from './Status'
const StocksAggregates = () => {
  const [selectedUnit, setSelectedUnit] = useState('CFT')
  const [openModal, setOpenModal] = useState(false);
  const aggregatesData = [
    { name: '30 MM', value: '9580 crr' },
    { name: '50 MM', value: '1911303 crr' },
    { name: 'WETMIX', value: '198403 crr' },
    { name: 'DUST', value: '198403 crr' },
    { name: 'GSB', value: '0' },
    { name: 'R-SAND', value: '207 crr' },
    { name: '12 MM', value: '0' },
    { name: '10 MM', value: '197 crr' },
  ]

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>All Products - 8</Text>

        <View style={styles.headerRight}>
          <View style={styles.toggleContainer}>
            <Pressable
              style={[
                styles.toggleButton,
                selectedUnit === 'CFT' && styles.activeToggle
              ]}
              onPress={() => setSelectedUnit('CFT')}>
              <Text style={[
                styles.toggleText,
                selectedUnit === 'CFT' && styles.activeText
              ]}>CFT</Text>
            </Pressable>
            <Pressable
              style={[
                styles.toggleButton,
                selectedUnit === 'Tons' && styles.activeToggle
              ]}
              onPress={() => setSelectedUnit('Tons')}>
              <Text style={[
                styles.toggleText,
                selectedUnit === 'Tons' && styles.activeText
              ]}>Tons</Text>
            </Pressable>
          </View>
        </View>

        <View>
          <Pressable
            style={styles.addButton}
            onPress={() => setOpenModal(true)}
          >
            <Text style={styles.addButtonText}>+</Text>
          </Pressable>
          {/* <Pressable
            style={styles.addButton}
            onPress={() => setOpenModal(true)}
          >
            <Text style={styles.addButtonText}>***</Text>
          </Pressable> */}
        </View>
      </View>


      {/* Cards Grid */}
      <View style={styles.gridContainer}>
        {aggregatesData.map((item, index) => (
          <Card
            key={index}
            bgColor={'#08776E'}
            height={72}
            style={styles.card}
            onPress={() => console.log('Card pressed:', item.name)}>
            <View style={styles.content}>
              <Text style={styles.title}>{item.name}</Text>
              <Text style={styles.value}>{item.value}</Text>
            </View>
          </Card>
        ))}
      </View>
      {openModal && <AddStocks setOpenModal={setOpenModal} />}

      {/* this is for card */}
      {/* {openModal && <Status setOpenModal={setOpenModal} />} */}

    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    // backgroundColor: "red",
    paddingHorizontal: 20,
    paddingTop: 20

  },
  headerTitle: {
    color: 'black',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF33',
    borderRadius: 8,
  },
  toggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  activeToggle: {
    backgroundColor: '#08776E',
  },
  toggleText: {
    color: 'black',
    fontSize: 14,

  },
  activeText: {
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#08776E',
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 20,
    lineHeight: 24,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 15,

  },
  card: {
    marginBottom: 16,

  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: 'white',
    fontSize: 18,
    marginBottom: 8,
    fontWeight: '500',
  },
  value: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
  },
})

export default StocksAggregates