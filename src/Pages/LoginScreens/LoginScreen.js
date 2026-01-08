import React, {useRef, useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Keyboard,
} from 'react-native';
import {
  signIn,
  signUp,
  signOut,
  confirmSignIn,
  fetchUserAttributes,
  fetchAuthSession,
} from '@aws-amplify/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import {v4 as uuidv4} from 'uuid';
import {PostDataRequest, GetDataRequest} from '../../Utils/APIKit';
import {getFCMToken} from '../../Notifications/NotificationServices';
import {getLoginType, OMS_NOAUTH_URL, setLoginType} from '../../../env-var';
import {DecryptText, EncryptText} from '../../Utils/EncryptPhone';
import {useDispatch} from 'react-redux';
import {
  storeUserDetails,
  storeBranchesCount,
  storeAuthUser,
} from '../../Redux/slices/AuthSlice';
import {StoreBranchId} from '../../Redux/slices/DashboardSlice';
import axios from 'axios';
import Svg, {Image, Path} from 'react-native-svg';
import {SCREEN_HEIGHT} from '../../Utils/Dimensions';

const LoginScreen = ({navigation}) => {
  const dispatch = useDispatch();
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');
  const [disabled, setDisabled] = useState(true);
  const [showSendOtp, setShowSendOtp] = useState(false);
  const [showOtpField, setShowOtpField] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [otpSent, setOtpSent] = useState(false);

  useEffect(() => {
    setLoginType('PASSWORDLESS');
  }, []);

  console.log('Current login type:', getLoginType());
  // Fixed function declaration syntax
  const handlenavigation = () => {
    navigation.navigate('PasswordLogIn');
  };

  // Create refs for OTP inputs
  const inputRefs = useRef(
    Array(6)
      .fill()
      .map(() => React.createRef()),
  );

  const handleCodeChange = (text, index) => {
    if (/^\d*$/.test(text)) {
      const newOtp = [...otp];
      newOtp[index] = text;
      setOtp(newOtp);

      // Auto-focus next input
      if (text && index < 5) {
        inputRefs.current[index + 1].focus();
      }

      // Clear previous error when typing
      if (otpError) setOtpError(false);
      if (errorMessage) setErrorMessage('');
      if (text && index === 5) {
        Keyboard.dismiss();
      }
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  // Validate partner function to generate the OTP
  const validatepartner = async phoneNumber => {
    // console.log('partner validation response: new api123', res);
    try {
      console.log('Validating partner:', phoneNumber);
      const cleanPhoneNumber = phoneNumber.replace(/^\+91/, '');
      if (!/^\d{10}$/.test(cleanPhoneNumber)) {
        return false;
      }
      const encrypted = EncryptText(cleanPhoneNumber);
      const apiUrl = `${OMS_NOAUTH_URL}/api/users/validPartnerCheckWithEncryptionCST`;
      console.log('Validating driver with API:', apiUrl);
 
      const response = await axios.post(apiUrl, null, {
        params: {encPhoneNo: encrypted},
      });
      console.log(
        'partner validation response:',
        response,
        response?.data?.code,
      );
      if (
        response?.status === 200 &&
        response?.data?.code === 'ELIGIBLE_FOR_LOGIN'
      ) {
        return true;
      } else {
        // Alert.alert('Invalid user', 'User not found. Please check the number.');
        Alert.alert(response?.data?.code, response?.data?.message);
        return false;
      }
    } catch (error) {
      const errorData = error?.response?.data;
      console.error('partner validation error:', errorData);
 
      Alert.alert(
        errorData?.code || 'Error',
        errorData?.message || 'Something went wrong',
      );
 
      return false;
    }
  };

  // Main OTP sending function based on your Redux action
  const sendOtp = async phoneNumber => {
    try {
      setLoading(true);
      setErrorMessage('');

      // First validate the partner with the API
      const isValidpartner = await validatepartner(phoneNumber);

      if (!isValidpartner) {
        setErrorMessage(
          'partner validation failed. Please check your phone number.',
        );
        setLoading(false);
        return false;
      }
      // Format the phone number correctly for Cognito
      const formattedPhone = phoneNumber.startsWith('+91')
        ? phoneNumber
        : `+91${phoneNumber.replace(/^\+91/, '')}`;

      console.log('Sending OTP to:', formattedPhone);

      // Try to sign out completely to clear any existing session
      try {
        await signOut({global: true});
        console.log('Successfully signed out any existing sessions');
      } catch (signOutError) {
        // It's okay if this fails
        console.log('Sign out before OTP send failed, but continuing');
      }

      // First try to create the user regardless of whether they exist or not
      try {
        console.log('Trying to create user first:', formattedPhone);
        try {
          // Try to sign up the user - this will fail with UserExistsException if already exists
          await signUp({
            username: formattedPhone,
            password: 'TemporaryPassword123!',
            options: {
              userAttributes: {
                phone_number: formattedPhone,
              },
            },
          });
          console.log('New user created successfully');
        } catch (signUpError) {
          // If the user already exists, that's fine - we'll continue with sign-in
          if (signUpError && signUpError.code === 'UsernameExistsException') {
            console.log('User already exists, proceeding with sign-in');
          } else {
            // For any other error, we'll log it but still try to sign in
            console.log(
              'Sign up error, but continuing:',
              signUpError && signUpError.message,
            );
          }
        }

        // Now try signing in regardless of whether sign-up succeeded or failed
        console.log('Proceeding with sign-in attempt');

        const signInOutput = await signIn({
          username: formattedPhone,
          options: {
            authFlowType: 'CUSTOM_WITHOUT_SRP',
          },
        });

        console.log('Sign in output:', signInOutput);

        if (
          signInOutput &&
          signInOutput.nextStep &&
          signInOutput.nextStep.signInStep ===
            'CONFIRM_SIGN_IN_WITH_CUSTOM_CHALLENGE'
        ) {
          setUser(signInOutput);
          setOtpSent(true);
          setShowOtpField(true);
          setShowSendOtp(false);
          setLoading(false);
          console.log('OTP sent successfully');
          return true;
        } else {
          throw new Error('Failed to trigger OTP challenge');
        }
      } catch (error) {
        // If we get here, something went wrong with sign-in even after trying sign-up
        console.log('Final error in sendOtp:', error && error.message);
        setErrorMessage(
          error && error.message ? error.message : 'Failed to send OTP',
        );
        setLoading(false);
        return false;
      }
    } catch (error) {
      let errorMessage = 'Failed to send OTP';
      if (error && error.message) {
        errorMessage = error.message;
      }
      console.log('Send OTP error:', errorMessage);

      setErrorMessage(errorMessage);
      setLoading(false);
      return false;
    }
  };

  // Handle OTP request
  const requestOtp = async () => {
    setOtp(['', '', '', '', '', '']);
    const success = await sendOtp(mobile);
    if (!success) {
      return;
    }
  };

  // Fixed function declaration syntax
  const handleVerify = () => {
    const otpValue = otp.join('');

    if (otpValue.length === 6) {
      confirmOtp(otpValue); // Call confirmOtp with the OTP value
      console.log('otpValue', otpValue);
    } else {
      setOtpError(true);
      setErrorMessage('Please enter all 6 digits');
    }
  };

  const confirmOtp = async otpValue => {
    if (!otpValue || otpValue.length !== 6) {
      setErrorMessage('Please enter valid 6-digit OTP.');
      return;
    }

    if (!user) {
      setErrorMessage('Please request OTP first.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setOtpError(false);

    try {
      // --- Confirm OTP ---
      const signInResult = await confirmSignIn({
        challengeResponse: otpValue,
      });
      console.log('SignIn result:', signInResult);
      // ✅ Only proceed if OTP was valid and user is signed in
      if (!signInResult.isSignedIn) {
        setErrorMessage('Invalid OTP. Please check and try again.');
        return;
      }

      if (signInResult.isSignedIn) {
        const session = await fetchAuthSession();
        const idToken = session.tokens?.idToken?.toString();
        const accessToken = session.tokens?.accessToken?.toString();
        const refreshToken = session.tokens?.refreshToken?.toString();
        const attributes = await fetchUserAttributes();
        console.log('User attributes:', attributes);

        await AsyncStorage.setItem(
          'REFRESH_TOKEN',
          JSON.stringify({
            token: idToken,
            Accesstoken: accessToken,
            id: uuidv4(),
          }),
        );

        // Run both API calls, but don't stop execution if one fails
        let res1, res, userDetails;

        try {
          const notifToken = await getFCMToken();
          const id = await DeviceInfo.getUniqueId();

          console.log('notifToken :: ', notifToken);

          res = await PostDataRequest(
            'roleUserRelation/allRoleUserRelationsForLoginUser',
            {mobileNotifyToken: notifToken, imeiNo: id},
          );
          console.log('PostDataRequest response:', res?.data);
        } catch (err) {
          console.error('Error in PostDataRequest:', err);
        }

        try {
          res1 = await GetDataRequest(
            `users/detailsOfLoginUserByPhone`,
            null,
            'default',
          );
          console.log('Get users/detailsOfLoginUserByPhone ', res1?.data);
          userDetails = res1?.data?.[0];
          console.log('userDetails', userDetails);
          console.log('userDetails', res1?.data);
        } catch (err) {
          console.error('Error in GetDataRequest:', err);
        }

        if (
          (res1?.status === 200 || res1?.status === 201) &&
          (res?.status === 200 || res?.status === 201)
        ) {
          console.log('branchId', userDetails?.['custom:branchId']);
          console.log('role', userDetails?.['custom:role']?.toLowerCase());
          console.log('branchCount', res?.data?.[0]?.branchesCount, res?.data);
          console.log('userDetails', userDetails);

          if (userDetails?.['custom:role']?.toLowerCase() === 'manager') {
            const branchId = userDetails?.['custom:branchId'];
            dispatch(storeUserDetails(userDetails));
            dispatch(storeBranchesCount(res?.data));
            dispatch(StoreBranchId(branchId));
          } else if (
            userDetails?.['custom:role']?.toLowerCase() === 'admin' &&
            res?.data?.[0]?.branchesCount > 1
          ) {
            dispatch(storeUserDetails(userDetails));
            dispatch(storeBranchesCount(res?.data));
          } else {
            const branchId = userDetails?.['custom:branchId'];
            dispatch(storeUserDetails(userDetails));
            dispatch(storeBranchesCount(res?.data));
            dispatch(StoreBranchId(branchId));
          }
          await AsyncStorage.setItem('USER_USERNAME', mobile);
          dispatch(storeAuthUser(signInResult));
        }
        await AsyncStorage.setItem('USER_USERNAME', mobile);
      } else {
        setErrorMessage('Authentication incomplete. Please try again.');
      }
    } catch (err) {
      console.error('OTP confirm/sign-in error:', err);
      let errorMsg = 'Invalid OTP or login failed.';

      if (err.name === 'CodeMismatchException') {
        errorMsg = 'Invalid OTP. Please check and try again.';
      } else if (err.name === 'ExpiredCodeException') {
        errorMsg = 'OTP has expired. Please request a new one.';
      } else if (err.name === 'NotAuthorizedException') {
        errorMsg = 'Invalid OTP. Please try again.';
      }
      setErrorMessage(errorMsg);
      setOtpError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = value => {
    if (/^\d*$/.test(value)) {
      setMobile(value);

      let errorMessage = '';

      if (value.length > 0) {
        // ❌ Rule 1: First digit must be 6, 7, 8, or 9
        if (!/^[6789]/.test(value)) {
          errorMessage = 'Phone number must start with 6, 7, 8, or 9';
        }

        // ❌ Rule 2: When exactly 10 digits, validate full number
        else if (value.length === 10) {
          if (!/^[6789]\d{9}$/.test(value)) {
            errorMessage = 'Must be 10 digits & start with 6,7,8,9';
          } else {
            // ❌ Rule 3: No digit can repeat more than 8 times
            const digitCounts = value.split('').reduce((acc, digit) => {
              acc[digit] = (acc[digit] || 0) + 1;
              return acc;
            }, {});
            if (Object.values(digitCounts).some(count => count > 8)) {
              errorMessage = 'A digit cannot repeat more than 8 times';
            }
          }
        }
      }

      setError(errorMessage);

      // ✅ Enable button only if valid & 10 digits
      if (errorMessage === '' && value.length === 10) {
        setDisabled(false);
        Keyboard.dismiss();
      } else {
        setDisabled(true);
      }
    } else {
      setError('Only numbers are allowed');

      setDisabled(true);
    }
  };

  // Derived state to check if OTP is complete
  const isOtpComplete = otp.join('').length === 6;

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: showOtpField ? SCREEN_HEIGHT * 0.2 : SCREEN_HEIGHT * 0.3,
        },
      ]}>
      <Text style={styles.title}>Welcome user</Text>
      <Text style={styles.subtitle}>Sign in using Mobile number</Text>

      {/* Mobile input */}
      <TextInput
        style={[
          styles.input,
          error ? {borderColor: 'red', color: 'red'} : {marginBottom: 10}, // change border & text color if error
        ]}
        placeholder="Enter Mobile Number"
        placeholderTextColor="#C0C0C0"
        keyboardType="number-pad"
        value={mobile}
        // onChangeText={setMobile}
        onChangeText={handleChange}
        maxLength={10}
        onFocus={() => {
          //setDisabled(true);
          setShowSendOtp(true);
          if (!otpSent) {
            setShowOtpField(false);
          }
            // Re-validate current value instead of blindly disabling
  if (mobile.length !== 10 || error) {
    setDisabled(true);
  }
        }}
        // editable={!loading}
        editable={!loading && !showOtpField} // 👈 disable when OTP field is shown
      />

      <View style={{alignItems: 'center', marginBottom: 10}}>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      {/* Show Send OTP button */}

      {showSendOtp && !showOtpField && (
        <TouchableOpacity
          style={[
            styles.button,
            (loading || disabled) && {backgroundColor: 'gray'}, // gray when disabled
            {marginTop: 20},
          ]}
          onPress={requestOtp}
          disabled={loading || disabled} // 👈 final check
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Send OTP</Text>
          )}
        </TouchableOpacity>
      )}

      {/* Show OTP field with Verify button */}
      {showOtpField && (
        <>
          <View style={styles.otpContainer}>
            <Text style={styles.otpInstruction}>
              Insert your verification code
            </Text>

            <View style={styles.codeContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={el => (inputRefs.current[index] = el)}
                  style={[
                    styles.codeInput,
                    otpError && styles.codeInputError,
                    digit ? styles.filledInput : {},
                  ]}
                  value={digit}
                  onChangeText={text => handleCodeChange(text, index)}
                  onKeyPress={e => handleKeyPress(e, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  editable={!loading}
                />
              ))}
            </View>
            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}
          </View>

          <TouchableOpacity
            style={styles.resendButton}
            onPress={requestOtp}
            disabled={loading}>
            <Text style={styles.resendText}>
              Didn't receive verification code?
            </Text>
            <Text style={styles.resendCode}>Resend Code</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              (!isOtpComplete || loading) && styles.disabledButton,
            ]}
            onPress={handleVerify}
            disabled={!isOtpComplete || loading} // Disabled until 6 digits entered
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Verify OTP</Text>
            )}
          </TouchableOpacity>
        </>
      )}

      {/* Or login with username */}
      {!showOtpField && (
        <>
          <Text style={styles.orText}>Or</Text>
          <TouchableOpacity
            style={styles.linkButton}
            onPress={handlenavigation}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              {/* SVG Icon */}
              <Svg
                xmlns="http://www.w3.org/2000/svg"
                width={20}
                height={20}
                fill="none"
                viewBox="0 0 24 24"
                stroke="black"
                style={{marginRight: 6}}>
                <Path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5.121 17.804A10.968 10.968 0 0112 15c2.485 0 4.735.896 6.879 2.804M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </Svg>

              {/* Text */}
              <Text style={styles.linkText}>Login with Username</Text>
            </View>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    // marginBottom: 10,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    marginVertical: 10,
    alignItems: 'center',
    backgroundColor: '#08776E',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
    textAlign: 'center',
  },
  otpInstruction: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 10,
  },
  orText: {
    textAlign: 'center',
    marginVertical: 10,
  },
  linkButton: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#F5F5F5',
    paddingVertical: 15,
  },
  linkText: {
    color: '#007bff',
    fontWeight: '600',
    color: '#4B5563',
  },
  resendButton: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 50,
  },
  resendText: {
    color: '#007bff',
    textDecorationLine: 'underline',
  },
  resendText: {
    fontSize: 14,
    color: '#555', // lighter gray
    textAlign: 'center',
  },

  resendCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000', // darker
    textAlign: 'center',
    marginTop: 4,
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
    backgroundColor: '#F5F5F5',
    padding: 10,
    paddingHorizontal: 25,
  },
  otpContainer: {
    backgroundColor: '#F5F5F5',
    marginVertical: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderRadius: 10,
  },
  codeInput: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 18,
    backgroundColor: '#fff',
  },
  filledInput: {
    borderColor: '#4caf50',
  },
  codeInputError: {
    borderColor: 'red',
  },
  inputIcon: {
    width: 24,
    aspectRatio: 1,
    backgroundColor: 'red',
  },
  //   input: {
  //   borderWidth: 1,
  //   borderColor: '#ccc',
  //   borderRadius: 6,
  //   padding: 10,
  //   marginBottom: 5,
  // },
  error: {
    color: 'red',
    fontSize: 12,
    marginTop: 2,
  },
});

export default LoginScreen;
