import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  Alert,
  TextInput,
  Image,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
  Dimensions,
  Button,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
// import {CognitoUser, AuthenticationDetails} from 'amazon-cognito-identity-js';
import {
  signIn,
  fetchUserAttributes,
  fetchAuthSession,
  signOut,
} from 'aws-amplify/auth';

import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';


import {GetDataRequest, PostDataRequest} from '../../Utils/APIKit';
import {getFCMToken} from '../../Notifications/NotificationServices';
import DeviceInfo from 'react-native-device-info';
import {SCREEN_WIDTH} from '../../Utils/Dimensions';
import {useDispatch} from 'react-redux';
import {store} from '../../Redux/store';
import {
  storeAuthUser,
  storeBranchesCount,
  storeUserDetails,
} from '../../Redux/slices/AuthSlice';
import Loading from '../../Components/Loading';
import {StoreBranchId} from '../../Redux/slices/DashboardSlice';
import {setLoginType} from '../../../env-var';
const uuidv4 = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r % 4) + 8;
    return v.toString(16);
  });
};

const PasswordLogIn = ({navigation}) => {
  useEffect(() => {
    // Set login type when this screen mounts
    setLoginType('PASSWORD');
    // Amplify.configure(getAmplifyConfig());
  }, []);
  // const { setUser } = useGlobal();
  const [loading, setLoading] = useState(false);
  const [toggleCheckBox, setToggleCheckBox] = useState(true);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const scrollViewRef = useRef();
  const dispatch = useDispatch();

  const [loginData, setLoginData] = useState({
    nameRef: true,
    passwordRef: false,
    invalidPassword: false,
    invalidUserName: false,
    invalid: '',
    username: '',
    password: '',
    showPass: false,
  });

  useEffect(() => {
    getDetails();

    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        scrollViewRef.current.scrollToEnd({animated: true});
      },
    );

    return () => {
      keyboardDidShowListener.remove();
    };
  }, []);

  const getDetails = async () => {
    let details = JSON.parse(await AsyncStorage.getItem('CREDENTIALS'));

    if (details) {
      setLoginData({
        ...loginData,
        username: details.username,
        password: details.password,
      });
    }
  };
  const onPressLogin = async () => {
    if (loginData.username.length === 0 || loginData.password.length === 0) {
      setErrorMessage('Please enter both username and password.');
      return;
    }

    setLoading(true);
    await signOut({global: true});
    console.log('Successfully signed out any existing sessions');
    try {
      // 1. Sign in
      const signInResult = await signIn({
        username: loginData.username,
        password: loginData.password,
      });
      console.log('SignIn result:', signInResult);

      // 2. Fetch tokens
      const session = await fetchAuthSession();
      const idToken = session.tokens?.idToken?.toString();
      const accessToken = session.tokens?.accessToken?.toString();
      const refreshToken = session.tokens?.refreshToken?.toString();

      console.log('Tokens:', {idToken, accessToken, refreshToken});

      await AsyncStorage.setItem(
        'REFRESH_TOKEN',
        JSON.stringify({
          token: idToken,
          Accesstoken: accessToken,
          id: uuidv4(),
        }),
      );

      // 3. Fetch attributes
      const attributes = await fetchUserAttributes();
      console.log('User attributes:', attributes);

      // 4. Notify backend (like your old API call)
      const notifToken = await getFCMToken();
      const id = await DeviceInfo.getUniqueId();

      const res = await PostDataRequest(
        `roleUserRelation/allRoleUserRelationsForLoginUser`,
        {
          mobileNotifyToken: notifToken,
          imeiNo: id,
        },
      );

      console.log('res of all role user', res);

      console.log('res of storeBranchesCount', res?.data);

      if (res?.status === 200 || res?.status === 201) {
        if (rememberMe) {
          await AsyncStorage.setItem(
            'CREDENTIALS',
            JSON.stringify({
              username: loginData.username,
              password: loginData.password,
            }),
          );
        } else {
          await AsyncStorage.removeItem('CREDENTIALS');
        }

        if (attributes['custom:role'] === 'manager') {
          const branchId = res?.data?.[0]?.branchId;
          dispatch(storeUserDetails(attributes));
          dispatch(storeBranchesCount(res?.data));
          dispatch(StoreBranchId(branchId));
        } else if (
          attributes['custom:role']?.toLowerCase() === 'admin' &&
          res?.data[0]?.branchesCount > 1
        ) {
          dispatch(storeUserDetails(attributes));
          dispatch(storeBranchesCount(res?.data));
        } else {
          const branchId = res?.data?.[0]?.branchId;
          dispatch(storeUserDetails(attributes));
          dispatch(storeBranchesCount(res?.data));
          dispatch(StoreBranchId(branchId));
        }

        await AsyncStorage.setItem('USER_USERNAME', loginData.username);

        setTimeout(() => {
          resetForm();
          console.log('SignIn result for dispacth function:', signInResult);
          dispatch(storeAuthUser(signInResult));
        }, 350);
      }
    } catch (err) {
      console.error('Login error:', err);
      switch (err.name) {
        case 'UserNotConfirmedException':
          setErrorMessage('Please confirm your email address.');
          break;
        case 'NotAuthorizedException':
          setErrorMessage('Incorrect username or password.');
          break;
        default:
          setErrorMessage(
            'Oops! Something went wrong. Please try again later.',
          );
          break;
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setLoginData({
      ...loginData,
      username: '',
      password: '',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={{flex: 1, backgroundColor: '#298573'}}>
        {loading && <Loading />}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoidingView}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
          <ScrollView
            contentContainerStyle={styles.scrollView}
            ref={scrollViewRef}
            keyboardShouldPersistTaps="handled">
            {/* Logo */}
            <View style={styles.logoContainer}>
              <Image
                source={{uri: 'logo_servcrust'}}
                style={styles.logo}
                resizeMode="contain"
              />
              <Text style={styles.head}>PARTNER</Text>

              <Image
                source={{uri: 'main_logo'}}
                style={styles.mainlogo}
                resizeMode="contain"
              />
            </View>

            {/* <Text style={styles.subHead}>Sign in to continue to ServCrust</Text> */}

            {/* Title */}
            <Text style={styles.title}>Sign in</Text>

            {/* Sub Title */}
            {/* <Text style={styles.subTitle}>Sign up for continue explore!</Text> */}

            <View style={styles.inputContainer}>
              <Text style={styles.inpText}>Username</Text>
              <View
                style={[
                  styles.inputWrapper,
                  loginData.nameRef && styles.inputWrapperFocused,
                ]}>
                <TextInput
                  style={styles.input}
                  autoCapitalize="none"
                  selectionColor="#FFF"
                  onFocus={() => setLoginData({...loginData, nameRef: true})}
                  onBlur={() => setLoginData({...loginData, nameRef: false})}
                  maxLength={45}
                  onChangeText={e => {
                    setLoginData({
                      ...loginData,
                      username: e,
                      invalidUserName: false,
                      invalid: '',
                    });
                  }}
                  placeholderTextColor={'#1c1c1e50'}
                  placeholder="Username"
                  value={loginData.username}
                />
                {loginData.username.length >= 1 && (
                  <Image
                    source={{uri: 'check_circle_fill'}}
                    style={[
                      styles.inputIcon,
                      {
                        marginTop: 10,
                        width: 22,
                        height: 22,
                        tintColor: 'white',
                      },
                    ]}
                    resizeMode="contain"
                  />
                )}
              </View>
              {loginData.invalidUserName && (
                <Text style={styles.errorTxt}>
                  Please enter a valid email address or username.
                </Text>
              )}
            </View>
            {/* Username */}

            {/* Password */}
            <View style={styles.inputContainer}>
              <Text style={styles.inpText}>Password</Text>
              <View
                style={[
                  styles.inputWrapper,
                  loginData.passwordRef && styles.inputWrapperFocused,
                ]}>
                <TextInput
                  style={styles.input}
                  autoCapitalize="none"
                  selectionColor="#FFF"
                  onChangeText={e => {
                    setLoginData({
                      ...loginData,
                      password: e,
                      invalidPassword: false,
                      invalid: '',
                    });
                  }}
                  placeholder="Password"
                  onFocus={() =>
                    setLoginData({...loginData, passwordRef: true})
                  }
                  onBlur={() =>
                    setLoginData({...loginData, passwordRef: false})
                  }
                  placeholderTextColor={'#1c1c1e50'}
                  maxLength={31}
                  secureTextEntry={!loginData.showPass}
                  value={loginData.password}
                />
                <TouchableOpacity
                  onPress={() => {
                    setLoginData({...loginData, showPass: !loginData.showPass});
                  }}
                  style={{marginTop: 10}}>
                  <Image
                    source={{
                      uri: loginData.showPass ? 'visibility' : 'visibility_off',
                    }}
                    style={[styles.inputIcon, {tintColor: 'white'}]}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>
              {loginData.invalidPassword && (
                <Text style={styles.errorTxt}>
                  Your password must be at least 6 characters long.
                </Text>
              )}
            </View>
            {errorMessage !== '' && (
              <Text style={styles.errorTxt}>{errorMessage}</Text>
            )}
            {/* <Text
        style={[
          styles.errorTxt,
          {
            marginHorizontal: width * 0.05,
            paddingHorizontal: 12,
            marginTop: 12,
          },
        ]}>
        {loginData?.invalid}
      </Text> */}
            {/* Login button */}
            <View style={styles.rememberMeContainer}>
              <TouchableOpacity onPress={() => setRememberMe(!rememberMe)}>
                <Image
                  source={{uri: rememberMe ? 'check_box' : 'check_box_outline'}}
                  style={{tintColor: 'white', height: 24, width: 24}}
                  resizeMode="contain"
                />
              </TouchableOpacity>
              <Text style={styles.rememberMeText}>Remember Me</Text>
            </View>

            <TouchableOpacity
              style={styles.signInBtnView}
              onPress={onPressLogin}
              activeOpacity={0.7}>
              <Text style={styles.signInBtnText}>Sign in</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
  },
  logoContainer: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomRightRadius: 30,
    borderBottomLeftRadius: 30,
  },
  logo: {
    marginTop: 15,
    width: 281,
    height: 44.59,
  },
  mainlogo: {
    width: 309.05,
    height: 298.72,
    marginTop: 30,
    marginBottom: 15,
  },
  title: {
    fontSize: 25,
    width: SCREEN_WIDTH,
    color: '#FFFFFF',
    textAlign: 'left',
    marginTop: 20,
    fontWeight: 'bold',
    paddingStart: 27,
  },
  head: {
    fontSize: 25,
    width: SCREEN_WIDTH,
    color: '#166054',
    textAlign: 'center',
    marginTop: 5,
    fontWeight: 'bold',
  },
  inputContainer: {
    width: SCREEN_WIDTH * 0.9,
    marginHorizontal: SCREEN_WIDTH * 0.05,
    height: 80,
    marginTop: 5,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  inputWrapper: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#FFFFFF',
    width: SCREEN_WIDTH * 0.9,
  },
  inputWrapperFocused: {
    borderBottomColor: '#FFFFFF',
  },
  input: {
    fontSize: 16,
    width: SCREEN_WIDTH * 0.9 - 48,
    height: 45,
    marginHorizontal: 5,
    color: '#1c1c1e',
  },
  inputIcon: {
    width: 24,
    aspectRatio: 1,
    //marginBottom:5
  },
  inpText: {
    fontSize: 12,
    lineHeight: 14.52,
    width: SCREEN_WIDTH * 0.9,
    color: '#FFFFFF',
    textAlign: 'left',
    marginTop: 8,
    fontWeight: '400',
    paddingStart: 8,
  },
  errorTxt: {
    fontSize: 10,
    lineHeight: 12,
    width: SCREEN_WIDTH * 0.9,
    color: 'red',
    textAlign: 'left',
    marginTop: 8,
    marginBottom: 8,
    fontWeight: '400',
    paddingStart: 8,
    marginHorizontal: SCREEN_WIDTH * 0.05,
  },
  rememberMeContainer: {
    marginHorizontal: SCREEN_WIDTH * 0.05,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
  },
  rememberMeText: {
    marginStart: 8,
    fontSize: 14,
    fontWeight: '400',
    color: '#FFFFFF',
  },
  signInBtnView: {
    width: SCREEN_WIDTH * 0.8,
    height: 56,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: SCREEN_WIDTH * 0.1,
    marginTop: 15,
  },
  signInBtnText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#298573',
    letterSpacing: 0.02,
    lineHeight: 24,
  },
});
export default PasswordLogIn;
