import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Image } from 'react-native';
import DatePicker from "react-native-date-picker";
import { Dropdown } from 'react-native-element-dropdown';

const FilterBottomSheet = ({ visible, onClose, onApplyFilters, companyId, isAdmin, defaultBranchId }) => {
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [branches, setBranches] = useState([]);

  const handleSubmit = () => {
    const filters = {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      branchId: isAdmin ? selectedBranch : defaultBranchId
    };
    onApplyFilters(filters);
    onClose();
  };

  const handleClearFilter = () => {
    setStartDate(new Date());
    setEndDate(new Date());
    setSelectedBranch(null);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.sheetContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Filters</Text>
            <TouchableOpacity onPress={onClose}>
              <Image
                source={{ uri: "close" }}
                style={styles.closeIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            {/* Start Date */}
            <View style={styles.filterSection}>
              <Text style={styles.label}>Start Date</Text>
              <TouchableOpacity 
                style={styles.dateButton}
                onPress={() => setShowStartDatePicker(true)}
              >
                <Text>{startDate.toLocaleDateString()}</Text>
                <Image
                  source={{ uri: "calendar" }}
                  style={styles.calendarIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
              <DatePicker
                modal
                open={showStartDatePicker}
                date={startDate}
                mode="date"
                onConfirm={(date) => {
                  setShowStartDatePicker(false);
                  setStartDate(date);
                }}
                onCancel={() => setShowStartDatePicker(false)}
              />
            </View>

            {/* End Date */}
            <View style={styles.filterSection}>
              <Text style={styles.label}>End Date</Text>
              <TouchableOpacity 
                style={styles.dateButton}
                onPress={() => setShowEndDatePicker(true)}
              >
                <Text>{endDate.toLocaleDateString()}</Text>
                <Image
                  source={{ uri: "calendar" }}
                  style={styles.calendarIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
              <DatePicker
                modal
                open={showEndDatePicker}
                date={endDate}
                mode="date"
                onConfirm={(date) => {
                  setShowEndDatePicker(false);
                  setEndDate(date);
                }}
                onCancel={() => setShowEndDatePicker(false)}
              />
            </View>

            {/* Branch Selection (for admin only) */}
            {isAdmin && (
              <View style={styles.filterSection}>
                <Text style={styles.label}>Branch</Text>
                <Dropdown
                  style={styles.dropdown}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  data={branches}
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder="Select Branch"
                  value={selectedBranch}
                  onChange={item => setSelectedBranch(item.value)}
                />
              </View>
            )}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.button, styles.clearButton]} 
              onPress={handleClearFilter}
            >
              <Text style={styles.clearButtonText}>Clear Filter</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.button, styles.submitButton]} 
              onPress={handleSubmit}
            >
              <Text style={styles.submitButtonText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheetContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  closeIcon: {
    width: 24,
    height: 24,
    tintColor: '#000',
  },
  content: {
    marginBottom: 20,
  },
  filterSection: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
  },
  calendarIcon: {
    width: 24,
    height: 24,
    tintColor: '#666',
  },
  dropdown: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
  },
  placeholderStyle: {
    fontSize: 16,
    color: '#666',
  },
  selectedTextStyle: {
    fontSize: 16,
    color: '#000',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButton: {
    backgroundColor: '#f5f5f5',
  },
  clearButtonText: {
    color: '#000',
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: '#298573',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
  },
});

export default FilterBottomSheet;