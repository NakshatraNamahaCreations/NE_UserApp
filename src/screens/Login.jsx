import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  BackHandler,
  ScrollView,
  StatusBar,
  Platform,
  ToastAndroid,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { apiUrl } from '../api-services/api-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import THEMECOLOR from '../utilities/color';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
// import auth from '@react-native-firebase/auth';
// import {firebase} from '@react-native-firebase/app';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useUserContext } from '../utilities/UserContext';
// import HeaderStatusBar from '../utilities/HeaderStatusBar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LoginManager, AccessToken } from 'react-native-fbsdk-next';

const width = Dimensions.get('window').width;
const CLIENT_ID =
  '606546459194-dataivreffvnkf9245bg2ar06gt5o4u4.apps.googleusercontent.com';

const IOS_CLIENT_ID =
  '606546459194-53g0a9ijsk8ncfmigh6e6nsmoqk7h9s1.apps.googleusercontent.com';

export default function Login() {
  const [showEye, setShowEye] = useState(false);
  const { setUserDataFromContext } = useUserContext();
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [loginType, setLoginType] = useState(0);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: CLIENT_ID,
      iosClientId: IOS_CLIENT_ID,
      offlineAccess: true,
    });
  }, []);

  useEffect(() => {
    let backPressCount = 0;
    let timer;

    const backAction = () => {
      backPressCount += 1;
      if (backPressCount === 1) {
        return true;
      } else if (backPressCount === 2) {
        return true;
      } else if (backPressCount >= 3) {
        BackHandler.exitApp();
        return false;
      }
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => {
      backHandler.remove();
    };
  }, []);

  const handleLoginWithMobileNumber = async () => {
    if (!mobileNumber) {
      Alert.alert('Mobile Number required');
      return;
    }
    setLoading(true);
    try {
      const config = {
        url: apiUrl.LOGIN_WITH_MOBILE,
        method: 'post',
        baseURL: apiUrl.BASEURL,
        headers: { 'Content-Type': 'application/json' },
        data: {
          mobilenumber: mobileNumber,
        },
      };
      const response = await axios(config);
      if (response) {
        console.log(response);
        // Alert.alert('Login Success');
        setLoading(false);
        setMobileNumber('');
        // Alert.alert(
        //   'OTP sent to entered mobile number',
        // );
        ToastAndroid.show(
          'OTP sent to entered mobile number',
          ToastAndroid.LONG,
        );
        console.log('login response:', response.data);
        navigation.navigate('Otp', {
          userRes: response.data.user,
          otp: response.data.otp,
        });
      }
    } catch (error) {
      setLoading(false);
      console.log('Catch error:', JSON.stringify(error, null, 2));
      Alert.alert('Error', error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWithEmail = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Email and Password required');
      return;
    }
    setLoading(true);
    try {
      const config = {
        url: apiUrl.USER_LOGIN,
        method: 'post',
        baseURL: apiUrl.BASEURL,
        headers: { 'Content-Type': 'application/json' },
        data: {
          email: email,
          password: password,
        },
      };
      const response = await axios(config);
      if (response.status === 200) {
        console.log(response);
        Alert.alert(response.data.message || 'Login Success!');
        await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
        setUserDataFromContext(response.data.user);
        setLoading(false);
        setEmail('');
        setPassword('');
        console.log('login response:', response.data);
        navigation.navigate('Enable Location');
      }
    } catch (error) {
      setLoading(false);
      console.log('catch error:', error);
      Alert.alert('Error', error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);

      if (Platform.OS === 'android') {
        await GoogleSignin.hasPlayServices({
          showPlayServicesUpdateDialog: true,
        });
      }

      const signInResult = await GoogleSignin.signIn();

      const idToken =
        signInResult?.data?.idToken || signInResult?.idToken || null;

      const googleUser = signInResult?.data?.user || signInResult?.user || null;

      if (!idToken) {
        throw new Error('No ID token received from Google');
      }

      const response = await fetch(
        `${apiUrl.BASEURL}${apiUrl.LOGIN_WITH_GOOGLE}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: idToken,
            email: googleUser?.email || '',
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || 'Backend login failed');
      }

      if (!data?.user) {
        try {
          await GoogleSignin.signOut();
          await GoogleSignin.revokeAccess();
          console.log('User signed out because account does not exist');
        } catch (signOutErr) {
          console.log('Google Sign-Out Error:', signOutErr);
        }

        Alert.alert('Login Failed', 'User does not exist. Please try again.', [
          {
            text: 'OK',
            onPress: () => handleGoogleLogin(),
          },
          { text: 'Cancel', style: 'cancel' },
        ]);

        return;
      }

      await AsyncStorage.setItem('user', JSON.stringify(data.user));
      setUserDataFromContext(data.user);
      navigation.navigate('Enable Location');
    } catch (err) {
      console.log('Google Sign-In Error:', err);

      if (err?.code === statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert('Cancelled', 'Google sign-in was cancelled');
      } else if (err?.code === statusCodes.IN_PROGRESS) {
        Alert.alert('Please wait', 'Google sign-in is already in progress');
      } else {
        Alert.alert('Google Sign-In Failed', err?.message || 'Unknown error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFacebookLogin = async () => {
    try {
      const result = await LoginManager.logInWithPermissions([
        'public_profile',
        'email',
      ]);

      if (result.isCancelled) {
        Alert.alert('Login cancelled');
        return; // <-- add return here
      }

      const data = await AccessToken.getCurrentAccessToken();
      if (!data) {
        Alert.alert('Something went wrong obtaining access token');

        return;
      }

      console.log('Access Token:', data.accessToken.toString());
      const response = await fetch(
        `https://graph.facebook.com/me?access_token=${data.accessToken}&fields=id,name,email,picture.type(large)`,
      );
      const profile = await response.json();

      console.log('Fetched Profile:', profile);

      if (profile?.name) {
        console.log('Logged in!', `Hi ${profile.name}`);
      }
    } catch (error) {
      console.error('Facebook Login Error:', error);
      console.log('Error', 'Login failed. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: 'white',
          position: 'absolute',
          width: '100%',
          height: '100%',
          zIndex: 10,
        }}
      >
        <ActivityIndicator size="small" color={THEMECOLOR.mainColor} />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar translucent backgroundColor="white" barStyle="dark-content" />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ padding: 20 }}>
          <Text style={styles.title}>Welcome!</Text>
          <Text
            style={{
              color: '#757575',
              fontSize: 16,
              textAlign: 'left',
              fontFamily: 'Montserrat-Medium',
              marginTop: 10,
            }}
          >
            Enter your email to start shopping and get awesome deals today!
          </Text>
          <View style={{ marginTop: 20 }}>
            {loginType === 0 ? (
              <View>
                <Text
                  style={{
                    color: '#1E1E1E',
                    fontSize: 14,
                    textAlign: 'left',
                    fontFamily: 'Montserrat-SemiBold',
                    marginTop: 10,
                  }}
                >
                  Email
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="example@gmail.com"
                  placeholderTextColor="#7d8592"
                  value={email.toLocaleLowerCase()}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                />

                <Text
                  style={{
                    color: '#1E1E1E',
                    fontSize: 14,
                    textAlign: 'left',
                    fontFamily: 'Montserrat-SemiBold',
                    marginTop: 10,
                  }}
                >
                  Password
                </Text>
                <View>
                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="#7d8592"
                    secureTextEntry={!showEye}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity
                    style={{ position: 'absolute', right: 15, top: 22 }}
                    onPress={() => setShowEye(prev => !prev)}
                  >
                    <Ionicons
                      name={showEye ? 'eye-outline' : 'eye-off-outline'}
                      color="black"
                      size={25}
                    />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => navigation.navigate('ForgotPassword')}
                >
                  <Text
                    style={{
                      color: '#156651',
                      fontSize: 14,
                      textAlign: 'left',
                      fontFamily: 'Montserrat-SemiBold',
                      marginVertical: 20,
                    }}
                  >
                    Forgot your password?
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.otpBtn}
                  onPress={loading ? null : handleWithEmail}
                  disabled={loading}
                >
                  <Text
                    style={{
                      color: THEMECOLOR.mainTextColor,
                      fontSize: 14,
                      fontFamily: 'Montserrat-Bold',
                    }}
                  >
                    {loading ? 'Logging in...' : 'Login'}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <Text
                  style={{
                    color: '#1E1E1E',
                    fontSize: 14,
                    textAlign: 'left',
                    fontFamily: 'Montserrat-SemiBold',
                    marginTop: 10,
                  }}
                >
                  Mobile Number
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="Mobile Number"
                  placeholderTextColor="#7d8592"
                  value={mobileNumber}
                  onChangeText={num =>
                    setMobileNumber(num.replace(/[^0-9]/g, ''))
                  }
                  keyboardType="numeric"
                  maxLength={10}
                  // value={onGoogleUser.user.email}
                />
                <TouchableOpacity
                  style={[styles.otpBtn, { marginVertical: 20 }]}
                  onPress={loading ? null : handleLoginWithMobileNumber}
                  disabled={loading}
                >
                  <Text
                    style={{
                      color: THEMECOLOR.mainTextColor,
                      fontSize: 14,
                      fontFamily: 'Montserrat-Bold',
                    }}
                  >
                    {loading ? 'Logging in...' : 'Login'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
            <View style={{ alignItems: 'center', marginTop: 20 }}>
              <Text
                style={{
                  color: 'black',
                  fontSize: 14,
                  fontFamily: 'Montserrat-Medium',
                }}
              >
                Or
              </Text>
            </View>
            <View
              style={{
                marginVertical: 10,
              }}
            >
              <TouchableOpacity
                style={styles.loginOptBtn}
                onPress={handleGoogleLogin}
              >
                <Image
                  source={require('../../assets/google.png')}
                  style={styles.logoSize}
                />
                <Text
                  style={{
                    color: '#737373',
                    fontSize: 14,
                    fontFamily: 'Montserrat-SemiBold',
                  }}
                >
                  {' '}
                  Login with Google
                </Text>
              </TouchableOpacity>
              {loginType === 0 ? (
                <TouchableOpacity
                  style={{
                    paddingTop: 7,
                    paddingBottom: 7,
                    borderRadius: 10,
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                    // height: 50,
                    width: '100%',
                    borderColor: THEMECOLOR.mainColor,
                    borderWidth: 1,
                    marginVertical: 5,
                  }}
                  onPress={() => setLoginType(1)}
                >
                  <FontAwesome name="mobile-phone" size={35} color="black" />
                  <Text
                    style={{
                      color: '#737373',
                      fontSize: 14,
                      fontFamily: 'Montserrat-SemiBold',
                      marginLeft: 4,
                    }}
                  >
                    {' '}
                    Login with Phone
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={{
                    paddingTop: 7,
                    paddingBottom: 7,
                    borderRadius: 10,
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                    // height: 50,
                    width: '100%',
                    borderColor: THEMECOLOR.mainColor,
                    borderWidth: 1,
                    marginVertical: 5,
                  }}
                  onPress={() => setLoginType(0)}
                >
                  <Ionicons name="mail" size={30} color="#677897" />
                  <Text
                    style={{
                      color: '#737373',
                      fontSize: 14,
                      fontFamily: 'Montserrat-SemiBold',
                      marginLeft: 4,
                    }}
                  >
                    {' '}
                    Login with Email
                  </Text>
                </TouchableOpacity>
              )}
              {/* <TouchableOpacity
                style={styles.loginOptBtn}
                onPress={handleFacebookLogin}>
                <Image
                  source={require('../../assets/facebookkk.png')}
                  style={{
                    width: 20,
                    height: 20,
                  }}
                />
                <Text
                  style={{
                    color: '#737373',
                    fontSize: 14,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  {' '}
                  Login with Facebook
                </Text>
              </TouchableOpacity> */}
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              style={{ marginVertical: 10, alignItems: 'center' }}
            >
              <Text
                style={{
                  color: 'black',
                  fontSize: 14,
                  fontFamily: 'Montserrat-Medium',
                }}
              >
                Don't have an account?{' '}
                <Text
                  style={{
                    color: THEMECOLOR.mainColor,
                    fontFamily: 'Montserrat-SemiBold',
                  }}
                >
                  Register
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    height: '100%',
  },
  backgroundVideo: {
    height: '100%',
    width: width,
  },
  logoImahe: {
    width: '100%',
    height: 100,
    resizeMode: 'center',
  },
  title: {
    color: 'black',
    fontSize: 25,
    textAlign: 'left',
    fontFamily: 'Montserrat-Bold',
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 10,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
    fontSize: 14,
    paddingHorizontal: 15,
    borderColor: '#D9D9D9',
    borderWidth: 1,
    marginTop: 10,
    paddingVertical: 15,
    height: 50,
  },
  otpBtn: {
    backgroundColor: THEMECOLOR.mainColor,
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    height: 50,
  },
  loginOptBtn: {
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 50,
    width: '100%',
    borderColor: THEMECOLOR.mainColor,
    borderWidth: 1,
    marginVertical: 5,
  },
  logoSize: {
    width: 23,
    height: 30,
  },
  animatedView: {
    marginBottom: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'black',
    opacity: 0.7,
  },
});

// C:\Program Files\OpenSSL-Win64\OpenSSL
