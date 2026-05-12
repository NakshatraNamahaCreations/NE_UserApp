import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Dimensions,
  TextInput,
  Alert,
  ActivityIndicator,
  ScrollView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { apiUrl } from '../api-services/api-constants';
import axios from 'axios';
import THEMECOLOR from '../utilities/color';
import useBackHandler from '../utilities/useBackHandler';
import { Checkbox } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

const screenHeight = Dimensions.get('window').height;

export default function Register() {
  useBackHandler();
  const [checked, setChecked] = useState(false);
  const [showEye, setShowEye] = useState(false);
  const [showEye1, setShowEye1] = useState(false);
  const navigation = useNavigation();
  const [userName, setUserName] = useState('');
  const [emailId, setEmailId] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [cPassword, setCPassword] = useState('');
  const [isResponse, setIsResponse] = useState(false);
  const [errorMessage, setErrorMessage] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    checkbox: '',
  });

  const animatedInput4 = useRef(new Animated.Value(-screenHeight)).current;
  const animatedInput5 = useRef(new Animated.Value(-screenHeight)).current;
  const animatedInput6 = useRef(new Animated.Value(-screenHeight)).current;

  const animatedInput1 = useRef(new Animated.Value(100)).current;
  const animatedInput2 = useRef(new Animated.Value(300)).current;
  const animatedInput3 = useRef(new Animated.Value(300)).current;
  const animatedButton = useRef(new Animated.Value(600)).current;
  const animatedRadio1 = useRef(new Animated.Value(400)).current;
  // const animatedRadio2 = useRef(new Animated.Value(400)).current;

  const asterisk = () => <Text style={{ color: '#f44336' }}>*</Text>;

  useEffect(() => {
    Animated.stagger(200, [
      Animated.timing(animatedInput4, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedInput5, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedInput6, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedInput1, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedInput2, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedInput3, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedButton, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedRadio1, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [
    animatedInput4,
    animatedInput6,
    animatedInput5,
    animatedInput1,
    animatedInput2,
    animatedInput3,
    animatedButton,
    animatedRadio1,
  ]);

  const handleSubmit = async () => {
    let newErrors = {
      name: '',
      email: '',
      mobile: '',
      password: '',
      confirmPassword: '',
      checkbox: '',
    };

    let hasError = false;

    if (!userName) {
      newErrors.name = 'Name is required';
      hasError = true;
    }

    if (!emailId) {
      newErrors.email = 'Email is required';
      hasError = true;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailId)) {
      newErrors.email = 'Invalid Email';
      hasError = true;
    }
    if (!mobileNumber) {
      newErrors.mobile = 'Mobile number is required';
      hasError = true;
    }
    if (mobileNumber.length !== 10) {
      newErrors.mobile = 'Enter a valid 10-digit number';
      hasError = true;
    }
    if (!password) {
      newErrors.password = 'Password is required';
      hasError = true;
    } else if (password.length < 8 || password.length > 16) {
      newErrors.password = 'Password must be between 8 and 16 characters.';
      hasError = true;
    } else if (!/[A-Z]/.test(password)) {
      newErrors.password =
        'Password must contain at least one uppercase letter.';
      hasError = true;
    } else if (!/[a-z]/.test(password)) {
      newErrors.password =
        'Password must contain at least one lowercase letter.';
      hasError = true;
    } else if (!/[0-9]/.test(password)) {
      newErrors.password = 'Password must contain at least one number.';
      hasError = true;
    } else if (!/[^A-Za-z0-9]/.test(password)) {
      newErrors.password =
        'Password must contain at least one special character.';
      hasError = true;
    }

    if (!cPassword) {
      newErrors.confirmPassword = 'Confirm password is required';
      hasError = true;
    }
    if (password !== cPassword) {
      newErrors.confirmPassword = 'Confirm password is not matching';
      console.log('Passwords do not match');
      hasError = true;
    }

    if (!checked) {
      newErrors.checkbox = 'You must accept the terms';
      hasError = true;
    }

    setErrorMessage(newErrors);

    if (hasError) {
      setIsResponse(false);
      return;
    }

    setIsResponse(true);
    try {
      const config = {
        url: apiUrl.USER_REGISTER,
        method: 'post',
        baseURL: apiUrl.BASEURL,
        headers: { 'Content-Type': 'application/json' },
        data: {
          username: userName,
          mobilenumber: mobileNumber,
          email: emailId,
          password: password,
        },
      };
      const response = await axios(config);
      if (response.status === 201) {
        Alert.alert('Success', response.data.message);
        setIsResponse(false);
        const userData = response.data.newUser;
        navigation.navigate('AddProfile', {
          userData: userData,
        });
      }
    } catch (error) {
      console.log('Unknown error:', error);
      if (error.response && error.response.data) {
        Alert.alert('Error', error.response.data.message);
      } else {
        Alert.alert('Error', 'An unknown error occurred');
      }
    } finally {
      setIsResponse(false);
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent barStyle="dark-content" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        <Text style={styles.title}>Create Account</Text>
        <Text
          style={{
            color: '#757575',
            fontSize: 16,
            textAlign: 'left',
            fontFamily: 'Montserrat-Medium',
            marginTop: 10,
          }}
        >
          Fill in your details below to get started on a seamless shopping
          experience.
        </Text>

        <View style={{ marginTop: 10 }}>
          <Text style={styles.inputLable}>Name {asterisk()}</Text>
          <TextInput
            style={styles.input}
            placeholder="Name"
            placeholderTextColor="#7d8592"
            value={userName}
            onChangeText={val => {
              const filtered = val.replace(/[^a-zA-Z\s]/g, '').trimStart();
              setUserName(filtered);
            }}
          />
          {errorMessage.name ? (
            <Text style={styles.errorText}>{errorMessage.name}</Text>
          ) : null}
          <Text style={styles.inputLable}>Email Id {asterisk()}</Text>
          <TextInput
            style={styles.input}
            placeholder="Email id"
            placeholderTextColor="gray"
            keyboardType="email-address"
            maxLength={50}
            value={emailId.toLocaleLowerCase()}
            onChangeText={val => setEmailId(val.toLowerCase())}
          />
          {errorMessage.email ? (
            <Text style={styles.errorText}>{errorMessage.email}</Text>
          ) : null}
          <Text style={styles.inputLable}>Mobile Number {asterisk()} </Text>
          <TextInput
            style={styles.input}
            placeholder="Mobile number"
            placeholderTextColor="gray"
            keyboardType="number-pad"
            maxLength={10}
            value={mobileNumber}
            onChangeText={val => setMobileNumber(val.replace(/[^0-9]/g, ''))}
          />
          {errorMessage.mobile ? (
            <Text style={styles.errorText}>{errorMessage.mobile}</Text>
          ) : null}
          <View>
            <Text style={styles.inputLable}>Password {asterisk()}</Text>
            <TextInput
              style={styles.input}
              placeholder="Create New Password"
              placeholderTextColor="gray"
              secureTextEntry={!showEye}
              value={password}
              onChangeText={val => setPassword(val)}
            />
            <TouchableOpacity
              style={{ position: 'absolute', right: 15, top: 52 }}
              onPress={() => setShowEye(prev => !prev)}
            >
              <Ionicons
                name={showEye ? 'eye-outline' : 'eye-off-outline'}
                color="black"
                size={25}
              />
            </TouchableOpacity>
          </View>
          {errorMessage.password ? (
            <Text style={styles.errorText}>{errorMessage.password}</Text>
          ) : null}
          <View>
            <Text style={styles.inputLable}>Confirm Password {asterisk()}</Text>
            <TextInput
              style={styles.input}
              placeholder="Confirm New Password"
              placeholderTextColor="gray"
              secureTextEntry={!showEye1}
              value={cPassword}
              onChangeText={val => setCPassword(val)}
            />
            <TouchableOpacity
              style={{ position: 'absolute', right: 15, top: 52 }}
              onPress={() => setShowEye1(prev => !prev)}
            >
              <Ionicons
                name={showEye1 ? 'eye-outline' : 'eye-off-outline'}
                color="black"
                size={25}
              />
            </TouchableOpacity>
          </View>
          {errorMessage.confirmPassword ? (
            <Text style={styles.errorText}>{errorMessage.confirmPassword}</Text>
          ) : null}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 5,
            }}
          >
            <View style={{ flex: 0.1 }}>
              <Checkbox
                status={checked ? 'checked' : 'unchecked'}
                onPress={() => {
                  setChecked(!checked);
                }}
              />
            </View>
            <View style={{ flex: 0.9 }}>
              <Text
                style={{
                  fontSize: 13,
                  color: 'black',
                  fontFamily: 'Montserrat-Medium',
                  marginTop: 10,
                  flexWrap: 'wrap',
                  // letterSpacing: 0.3,
                }}
              >
                By clicking Create Account, you acknowledge you have read and
                agreed to our{' '}
                <Text
                  onPress={() => navigation.navigate('TermsCondition')}
                  style={{ color: '#156651' }}
                >
                  Terms of Use
                </Text>{' '}
                and{' '}
                <Text
                  onPress={() => navigation.navigate('PrivacyPolicy')}
                  style={{ color: '#156651' }}
                >
                  Privacy Policy
                </Text>
                .
              </Text>
            </View>
          </View>
          {errorMessage.checkbox ? (
            <Text style={styles.errorText}>{errorMessage.checkbox}</Text>
          ) : null}
          <TouchableOpacity
            // disabled={!checked ? true : false}
            style={[
              styles.submitBtn,
              {
                backgroundColor: checked ? THEMECOLOR.mainColor : '#C5C5C5',
              },
            ]}
            disabled={isResponse ? true : false}
            onPress={isResponse ? null : handleSubmit}
            // onPress={() => navigation.navigate('AddProfile')}
          >
            {isResponse ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text
                style={{
                  color: THEMECOLOR.mainTextColor,
                  fontSize: 14,
                  fontFamily: 'Montserrat-Bold',
                }}
              >
                Next
              </Text>
            )}
          </TouchableOpacity>
          {/* <View style={{marginVertical: 10, alignItems: 'center'}}>
            <Text
              style={{
                color: 'black',
                fontSize: 14,
                fontFamily: 'Montserrat-Medium',
              }}>
              Or continue with
            </Text>
          </View>
          <View
            style={{
              marginVertical: 10,
              flexDirection: 'row',
              justifyContent: 'center',
            }}>
            <TouchableOpacity>
              <Image
                source={require('../../assets/facebook.png')}
                style={{width: 53, height: 53, borderRadius: 5}}
              />
            </TouchableOpacity>
            <TouchableOpacity 
            >
              <Image
                source={require('../../assets/search.png')}
                style={{width: 50, height: 50, borderRadius: 5, marginLeft: 35}}
              />
            </TouchableOpacity>
          </View> */}
          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            style={{
              marginVertical: 10,
              alignItems: 'center',
              marginBottom: 50,
            }}
          >
            <Text
              style={{
                color: 'black',
                fontSize: 14,
                fontFamily: 'Montserrat-Medium',
              }}
            >
              Already have an account?{' '}
              <Text
                style={{
                  color: THEMECOLOR.mainColor,
                  fontFamily: 'Montserrat-SemiBold',
                }}
              >
                Login
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 15,
  },
  logo: {
    width: 150,
    height: 150,
    borderRadius: 50,
    resizeMode: 'cover',
    marginBottom: 32,
  },
  title: {
    color: 'black',
    fontSize: 25,
    textAlign: 'left',
    fontFamily: 'Montserrat-Bold',
  },
  inputLable: {
    color: '#1E1E1E',
    fontSize: 14,
    textAlign: 'left',
    fontFamily: 'Montserrat-SemiBold',
    marginTop: 10,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 10,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
    fontSize: 14,
    marginBottom: 10,
    paddingHorizontal: 15,
    borderColor: '#D9D9D9',
    borderWidth: 1,
    marginTop: 10,
    paddingVertical: 15,
    height: 50,
  },
  submitBtn: {
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    height: 50,
    marginTop: 16,
    marginBottom: 20,
  },
  animatedView: {
    // marginBottom: 16, // Adjust spacing between animated elements
    // marginBottom: 5,
  },
  textContainer: {
    position: 'relative',
    // top: ,
    borderRadius: 10,
  },
  textContainer1: {
    position: 'relative',
    // top: 30,
    borderRadius: 10,
  },
  text: {
    color: '#878787',
    fontFamily: 'Montserrat-Medium',
  },
  link: {
    textDecorationLine: 'underline',
    textDecorationColor: '#878787',
  },
  errorText: {
    color: 'red',
    fontFamily: 'Montserrat-SemiBold',
    fontSize: 12,
    // marginVertical: 10,
  },
});

// <Draggable
//   key={`${image.id}+${index + 1}`}
//   x={image.x}
//   y={image.y}
//   onDragRelease={(event, gestureState) => {
//     updateImagePosition(
//       image.id,
//       gestureState.moveX,
//       gestureState.moveY,
//     );
//   }}
//   onLongPress={() => handleDeleteImage(image.id)}>
//   <Image source={image.uri} style={styles.image} />
// </Draggable>
