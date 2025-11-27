import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import BottomSheet from '../../Components/BottomSheet';

const AddStocks = ({ setOpenModal }) => {
    const [formData, setFormData] = useState({
        Typeofbricks: '',
        Specifications: '',
        Dimension: '',
        Quantity: '',
    });

    // States for dropdown open
    const [typeofbricksOpen, setTypeofbricksOpen] = useState(false);
    const [specificationsOpen, setSpecificationsOpen] = useState(false);
    const [dimensionOpen, setDimensionsOpen] = useState(false);

    // Dropdown items
    const [typesofbricks] = useState([
        { label: 'Red Clay Bricks', value: 'Red Clay Bricks' },
        { label: 'Fly Ash Bricks', value: 'Fly Ash Bricks' },
        { label: 'Concrete Bricks', value: 'Concrete Bricks' },
    ]);

    const [specificationOptions] = useState([
        { label: 'SLB Brick', value: 'SLB Brick' },
        { label: '12 inc wall brick', value: '12 inc wall brick' },
        { label: 'fly ash brick', value: 'fly ash brick' },
    ]);

    const [dimensionOptions] = useState([
        { label: '9*4*8', value: '9*4*8' },
        { label: '9*9*13', value: '9*9*13' },
        { label: '9*5*8', value: '9*5*8' },
    ]);

    // Handle form changes
    const handleChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle dropdown changes
    const setTypeofbricksValue = (show) => {
        setFormData(prev => ({
            ...prev,
            Typeofbricks: show(prev.Typeofbricks)
        }));
    };

    const setSpecificationsValue = (show) => {
        setFormData(prev => ({
            ...prev,
            Specifications: show(prev.Specifications)
        }));
    };

    const setDimensionValue = (show) => {
        setFormData(prev => ({
            ...prev,
            Dimension: show(prev.Dimension)
        }));
    };

    // Handle form submission
    const handleSubmit = () => {
        console.log(formData);
        setOpenModal(false);
    };

    return (
        <BottomSheet title="Add Manual Stocks" setOpenModal={setOpenModal} close={true}>
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                <View style={styles.container}>
                    <View style={[styles.inputContainer, { zIndex: 3000 }]}>
                        <Text style={styles.label}>Type of Bricks*</Text>
                        <DropDownPicker
                            open={typeofbricksOpen}
                            value={formData.Typeofbricks}
                            items={typesofbricks}
                            setOpen={setTypeofbricksOpen}
                            setValue={setTypeofbricksValue}
                            style={styles.dropdown}
                            dropDownContainerStyle={styles.dropdownContainer}
                            placeholder="Select Type of Bricks"
                            listMode="SCROLLVIEW"
                        />
                    </View>

                    <View style={[styles.inputContainer, { zIndex: 2000 }]}>
                        <Text style={styles.label}>Specifications*</Text>
                        <DropDownPicker
                            open={specificationsOpen}
                            value={formData.Specifications}
                            items={specificationOptions}
                            setOpen={setSpecificationsOpen}
                            setValue={setSpecificationsValue}
                            style={styles.dropdown}
                            dropDownContainerStyle={styles.dropdownContainer}
                            placeholder="Select Specifications"
                            listMode="SCROLLVIEW"
                        />
                    </View>

                    <View style={[styles.inputContainer, { zIndex: 1000 }]}>
                        <Text style={styles.label}>Dimensions*</Text>
                        <DropDownPicker
                            open={dimensionOpen}
                            value={formData.Dimension}
                            items={dimensionOptions}
                            setOpen={setDimensionsOpen}
                            setValue={setDimensionValue}
                            style={styles.dropdown}
                            dropDownContainerStyle={styles.dropdownContainer}
                            placeholder="Select Dimensions"
                            listMode="SCROLLVIEW"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Quantity*</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.Quantity}
                            onChangeText={(text) => handleChange('Quantity', text)}
                            keyboardType='decimal-pad'
                            placeholder="Enter quantity"
                            placeholderTextColor="#C0C0C0"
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
            </ScrollView>
        </BottomSheet>
    );
};

const styles = StyleSheet.create({
    scrollView: {
        maxHeight: '100%',
    },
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
    input: {
        height: 48,
        paddingHorizontal: 16,
        fontSize: 14,
        borderRadius: 25,
        borderWidth: 1,
        backgroundColor: "#EFEFF4",
        borderColor: "#4E4B6659",
        color:'#000',
    },
    dropdown: {
        height: 48,
        borderWidth: 1,
        borderRadius: 25,
        backgroundColor: "#EFEFF4",
        borderColor: "#4E4B6659"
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
    cancelButtonContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#1FBF21',
        height: 58,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 50
    },
    cancelText: {
        color: '#333333',
        fontSize: 16,
    }
});

export default AddStocks;