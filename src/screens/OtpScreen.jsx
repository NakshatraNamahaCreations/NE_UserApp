import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import OTPTextInput from 'react-native-otp-textinput';
import { apiUrl } from '../api-services/api-constants';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import THEMECOLOR from '../utilities/color';
import { useUserContext } from '../utilities/UserContext';
import { useLocationContext } from '../utilities/UserLocation';

function OtpScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const userRes = route.params.userRes;
  const tempOtp = route.params.otp;
  const { setUserDataFromContext } = useUserContext();
    const { setLocationData} = useLocationContext();
  const [loading, setLoading] = useState(false);
  console.log('userRes in OTP SCreen', userRes.mobilenumber);
  console.log('tempOtp', tempOtp);

  const [timer, setTimer] = useState(60);
  const [otpValue, setOtpValue] = useState('');

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(prevTimer => prevTimer - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const reSendOtp = async () => {
    // const mobileNumber = 8917267337;
    const mobileNumber = userRes.mobilenumber;
    try {
      const config = {
        url: apiUrl.RESEND_OTP,
        method: 'post',
        baseURL: apiUrl.BASEURL,
        headers: { 'Content-Type': 'application/json' },
        data: {
          mobilenumber: mobileNumber,
        },
      };
      const response = await axios(config);
      if (response.status === 200) {
        console.log('Resend Responce:', response.data.message);
        Alert.alert('OTP Sent');
        setTimer(60);
        // console.log(response.message || 'OTP Sent Successfully');
      }
    } catch (error) {
      // setLoading(false);
      console.log('catch error:', error);
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to send otp',
      );
    }
  };
  console.log('otpValue', otpValue);

  const verifyOTP = async () => {
    if (!otpValue) {
      Alert.alert('Please Enter OTP');
    }
    setLoading(true);
    try {
      const config = {
        url: apiUrl.VERIFY_OTP,
        method: 'post',
        baseURL: apiUrl.BASEURL,
        headers: { 'Content-Type': 'application/json' },
        data: {
          mobilenumber: userRes.mobilenumber,
          otp: otpValue,
        },
      };
      const response = await axios(config);
      if (response.status === 200) {
        console.log('Verify Response:', response.data.message);
        Alert.alert(response.data.message || 'Login Success');
        await AsyncStorage.setItem('user', JSON.stringify(userRes));
        setUserDataFromContext(userRes);
        // remve once loc issue fix
        // setLocationData({
        //     address: "1st floor, Darshan Plaza, Dwaraka Nagar, Banashankari 6th Stage 1st Block, Channasandra, Rajarajeshwari Nagar, Bengaluru, Karnataka 560098, India",
        //     markerCoordinate: {latitude:12.900526, longitude:77.5231878},
        //   }); 
    // navigation.navigate('Calender');   //remve once loc issue fix
        navigation.navigate('Enable Location'); 
      }
    } catch (error) {
      setLoading(false);
      console.log('catch error:', error);
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to verify otp',
      );
    }
  };

  return (
    <>
      <View style={styles.container}>
        <View style={{ alignItems: 'center' }}>
          <Image
            source={require('../../assets/one-time-password.png')}
            style={styles.logo}
          />
        </View>

        <Text style={styles.helperText}>OTP</Text>
        <Text style={{
          color: 'red',
          fontSize: 16,
          marginTop: 20,
          marginBottom: 12,
          fontFamily: 'Montserrat-Medium',
        }}>OTP: {tempOtp}</Text>

        {/* <TextInput style={styles.input} keyboardType="numeric" /> */}
        <OTPTextInput
          // ref={e => (otpInput = e)}
          textInputStyle={{
            borderWidth: 1,
            borderBottomWidth: 1,
            borderRadius: 5,
            marginTop: 10,
          }}
          handleTextChange={te => setOtpValue(te)}
          inputCount={6}
          tintColor={THEMECOLOR.mainColor}
        />
        {/* <OTPTextInput ref={e => (this.otpInput = e)} /> */}
        {/* <OtpInputs handleChange={code => console.log(code)} numberOfInputs={6} /> */}

        <Text
          style={{
            color: '#7d8592',
            fontSize: 15,
            textAlign: 'center',
            padding: 25,
            fontFamily: 'Montserrat-Medium',
          }}>
          Enter OTP received on previously entered mobile number
        </Text>
        <Text
          style={{
            color: '#7d8592',
            fontSize: 12,
            textAlign: 'center',
            fontFamily: 'Montserrat-Medium',
          }}>
          Resend OTP in {timer} sec
        </Text>
        {timer === 0 && (
          <TouchableOpacity onPress={reSendOtp}>
            <Text
              style={{
                color: THEMECOLOR.mainColor,
                fontSize: 12,
                textAlign: 'center',
                fontFamily: 'Montserrat-SemiBold',
                marginVertical: '3%',
                textDecorationLine: 'underline',
              }}>
              Resend OTP
            </Text>
          </TouchableOpacity>
        )}
        <View style={{ alignItems: 'center' }}>
          <TouchableOpacity
            style={styles.otpBtn}
            // onPress={() => navigation.navigate('Enable Location')}
            onPress={loading ? null : verifyOTP}>
            <Text
              style={{
                color: THEMECOLOR.mainTextColor,
                fontSize: 14,
                fontFamily: 'Montserrat-SemiBold',
              }}>
              {loading ? 'Verifying' : 'Submit'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 150,
    height: 150,
    borderRadius: 50,
    resizeMode: 'cover',
  },
  helperText: {
    color: 'black',
    fontSize: 30,
    marginTop: 20,
    marginBottom: 12,
    fontFamily: 'Montserrat-Medium',
    letterSpacing: 2,
  },
  input: {
    // backgroundColor: '#EFEFEF',
    borderColor: 'transparent',
    borderBottomWidth: 1,
    borderBottomColor: '#7460e4',
    width: '20%',
    height: 30,
    paddingTop: 5,
    paddingBottom: 5,
    color: '#4b4b4b',
    fontSize: 20,
    // paddingLeft: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  otpBtn: {
    backgroundColor: THEMECOLOR.mainColor,
    // height: 50,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 7,
    borderColor: 'transparent',
    elevation: 3,
    marginTop: '5%',
    // marginHorizontal: 70,
    width: 150,
  },
});
export default OtpScreen;
