import React, {useRef, useState} from 'react';
import {View, TextInput, StyleSheet, Animated} from 'react-native';

const OtpInput = ({
  length = 6,
  value = '',
  onChange = () => {},
  inputStyle = {},
  containerStyle = {},
}) => {
  const inputs = [];
  const focusAnimations = useRef(
    Array.from({length}, () => new Animated.Value(1)), // Initial scale values
  ).current;

  const handleInputChange = (text, index) => {
    const newOtp = value.split('');
    newOtp[index] = text;

    // Trigger the onChange callback
    onChange(newOtp.join(''));

    // Focus the next input if available
    if (text.length > 0 && index < length - 1) {
      inputs[index + 1]?.focus();
    }
  };

  const handleBackspace = (text, index) => {
    const newOtp = value.split('');
    newOtp[index] = text;

    // Trigger the onChange callback
    onChange(newOtp.join(''));

    // Focus the previous input if available
    if (text.length === 0 && index > 0) {
      inputs[index - 1]?.focus();
    }
  };

  const handleFocus = index => {
    Animated.timing(focusAnimations[index], {
      toValue: 1.2,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleBlur = index => {
    Animated.timing(focusAnimations[index], {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {Array.from({length}).map((_, index) => (
        <Animated.View
          key={index}
          style={[
            styles.animatedContainer,
            {transform: [{scale: focusAnimations[index]}]},
          ]}>
          <TextInput
            ref={input => (inputs[index] = input)} // Store input refs
            style={[styles.input, inputStyle]}
            keyboardType="numeric"
            maxLength={1}
            value={value[index] || ''}
            onChangeText={text => handleInputChange(text, index)}
            onFocus={() => handleFocus(index)}
            onBlur={() => handleBlur(index)}
            onKeyPress={({nativeEvent}) => {
              if (nativeEvent.key === 'Backspace') {
                handleBackspace('', index);
              }
            }}
          />
        </Animated.View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  animatedContainer: {
    marginHorizontal: 5, // Add spacing between animated inputs
  },
  input: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    textAlign: 'center',
    fontSize: 18,
    color: '#000',
  },
});

export default OtpInput;
