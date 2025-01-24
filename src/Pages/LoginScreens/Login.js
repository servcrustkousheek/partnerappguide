import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';
import CheckBox from '@react-native-community/checkbox';
import {useFormik} from 'formik';
import * as Yup from 'yup';
import {AuthenticationDetails, CognitoUser} from 'amazon-cognito-identity-js';
import {cognitoPool} from '../../Utils/cognito-pool';
import AsyncStorage from '@react-native-async-storage/async-storage';
import UuidV4 from '../../Utils/UuidGenrator';
import {useDispatch} from 'react-redux';
import {storeAuthUser} from '../../Redux/slices/AuthSlice';

const SCREEN_WIDTH = Dimensions.get('window').width;
const BRANDCOLOR = '#007BFF';

const LoginScreen = () => {
  const [toggleCheckBox, setToggleCheckBox] = useState(true);
  const dispatch = useDispatch();

  // Formik and Yup integration
  const formik = useFormik({
    initialValues: {
      username: '',
      password: '',
    },
    validationSchema: Yup.object({
      username: Yup.string().required('Username is required'),
      password: Yup.string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
    }),
    onSubmit: values => {
      const authenticationDetails = new AuthenticationDetails({
        Username: values?.username,
        Password: values?.password,
      });
      const user = new CognitoUser({
        Username: values?.username,
        Pool: cognitoPool,
      });

      user.authenticateUser(authenticationDetails, {
        onSuccess: async result => {
          var token = result.getAccessToken().getJwtToken();
          var Accesstoken = result.getAccessToken().getJwtToken();
          var userdetails = result.getIdToken().payload;
          console.log(Accesstoken, userdetails, 'jkllkjlkjlk');
          dispatch(storeAuthUser(user));
          await AsyncStorage.setItem(
            'REFRESH_TOKEN',
            JSON.stringify({
              token: token,
              id: UuidV4(),
            }),
          );
        },
        onFailure: err => {
          console.error('Error logging in!', err);
        },
      });
    },
  });

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={{uri: 'logo'}}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.head}>Welcome to Order Management</Text>
        <Text style={styles.title}>Sign in</Text>

        {/* Username Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.inpText}>Username</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              autoCapitalize="none"
              placeholder="Username"
              placeholderTextColor="#1c1c1e50"
              value={formik.values.username}
              onChangeText={formik.handleChange('username')}
              onBlur={formik.handleBlur('username')}
            />
          </View>
          {formik.touched.username && formik.errors.username && (
            <Text style={styles.errorTxt}>{formik.errors.username}</Text>
          )}
        </View>

        {/* Password Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.inpText}>Password</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              autoCapitalize="none"
              secureTextEntry
              placeholder="Password"
              placeholderTextColor="#1c1c1e50"
              value={formik.values.password}
              onChangeText={formik.handleChange('password')}
              onBlur={formik.handleBlur('password')}
            />
          </View>
          {formik.touched.password && formik.errors.password && (
            <Text style={styles.errorTxt}>{formik.errors.password}</Text>
          )}
        </View>

        {/* Remember Me Checkbox */}
        <View style={styles.checkboxContainer}>
          <CheckBox
            disabled={false}
            value={toggleCheckBox}
            boxType="square"
            tintColor="#0000001F"
            onCheckColor="#FFF"
            onTintColor={BRANDCOLOR}
            onFillColor={BRANDCOLOR}
            style={{width: 24, height: 24}}
            onValueChange={newValue => setToggleCheckBox(newValue)}
          />
          <Text style={styles.checkboxText}>Remember Me</Text>
        </View>

        {/* Sign In Button */}
        <TouchableOpacity
          style={styles.signInBtnView}
          onPress={formik.handleSubmit}
          activeOpacity={0.7}>
          <Text style={styles.signInBtnText}>Sign in</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logoContainer: {
    marginTop: 22,
    width: SCREEN_WIDTH,
    alignItems: 'center',
  },
  logo: {
    width: 281,
    height: 44.59,
  },
  title: {
    fontSize: 32,
    width: SCREEN_WIDTH,
    color: '#022150',
    textAlign: 'left',
    marginTop: 22,
    fontWeight: 'bold',
    paddingStart: 27,
  },
  head: {
    fontSize: 19,
    width: SCREEN_WIDTH,
    color: '#022150',
    textAlign: 'center',
    marginTop: 50,
    fontWeight: 'bold',
  },
  inputContainer: {
    width: SCREEN_WIDTH * 0.9,
    marginHorizontal: SCREEN_WIDTH * 0.05,
    height: 80,
    marginTop: 8,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  inputWrapper: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#D3D3D3',
    width: SCREEN_WIDTH * 0.9,
  },
  input: {
    fontSize: 16,
    width: SCREEN_WIDTH * 0.9 - 48,
    height: 45,
    marginHorizontal: 8,
    color: '#1c1c1e',
  },
  inpText: {
    fontSize: 12,
    lineHeight: 14.52,
    color: '#6A6F7D',
    textAlign: 'left',
    marginTop: 8,
    fontWeight: '400',
    paddingStart: 8,
  },
  errorTxt: {
    fontSize: 10,
    color: 'red',
    marginTop: 4,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SCREEN_WIDTH * 0.05,
    marginTop: 12,
  },
  checkboxText: {
    marginStart: 8,
    fontSize: 18,
    fontWeight: '400',
    color: '#00000099',
  },
  signInBtnView: {
    width: SCREEN_WIDTH * 0.8,
    height: 56,
    backgroundColor: BRANDCOLOR,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: SCREEN_WIDTH * 0.1,
    marginTop: 80,
  },
  signInBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
});

export default LoginScreen;
