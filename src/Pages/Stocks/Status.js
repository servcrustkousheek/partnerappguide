import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import BottomSheet from '../../Components/BottomSheet';

const Status = ({ setOpenModal }) => {
    const [formData, setFormData] = useState({
        status: '',
    });

    // States for dropdown open
    const [statusOpen, setStatusOpen] = useState(false);

    // Dropdown items
    const statusOptions = [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
    ];

    // Handle dropdown value change
    const handleStatusChange = (value) => {
        setFormData((prev) => ({
            ...prev,
            status: value,
        }));
    };

    // Handle form submission
    const handleSubmit = () => {
        console.log(formData);
        setOpenModal(false);
    };

    return (
        <BottomSheet title="Edit Product" setOpenModal={setOpenModal} close={true}>
            <View style={styles.container}>
                <View style={[styles.inputContainer, { zIndex: statusOpen ? 1000 : 1 }]}>
                    <Text style={styles.label}>Status*</Text>
                    <DropDownPicker
                        open={statusOpen}
                        value={formData.status}
                        items={statusOptions}
                        setOpen={setStatusOpen}
                        setValue={(callback) => handleStatusChange(callback(formData.status))}
                        style={styles.dropdown}
                        dropDownContainerStyle={styles.dropdownContainer}
                        placeholder="Select Status"
                    />
                </View>

                <TouchableOpacity
                    style={styles.addButton}
                    onPress={handleSubmit}
                >
                    <Text style={styles.buttonText}>SAVE</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => setOpenModal(false)}
                >
                    <Text style={styles.cancelText}>Close</Text>
                </TouchableOpacity>
            </View>

        </BottomSheet>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 16,
        marginTop: -16,
        position: 'relative',
    },
    inputContainer: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        color: '#333333',
        marginBottom: 8,
    },
    dropdown: {
        height: 48,
        borderWidth: 1,
        borderRadius: 25,
        backgroundColor: "#EFEFF4",
        borderColor: "#4E4B6659",
    },
    dropdownContainer: {
        backgroundColor: '#F7F7F7',
        borderWidth: 0,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    addButton: {
        backgroundColor: '#1FBF21',
        height: 58,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 24,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    cancelButton: {
        backgroundColor: '#1FBF21',
        height: 58,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 200,
    },
    cancelText: {
        color: '#333333',
        fontSize: 16,
    },
});

export default Status;