import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator, 
  Image,
  Alert,
} from 'react-native';
import React, {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {apiUrl} from '../api-services/api-constants';
import THEMECOLOR from '../utilities/color';
import useBackHandler from '../utilities/useBackHandler';

export default function ForgotPassword() {
  useBackHandler();
  const navigation = useNavigation();
  const [emailAddress, setEmailAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMail = async () => {
    setLoading(true);

    if (!emailAddress) {
      Alert.alert('Please enter your email address');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${apiUrl.BASEURL}${apiUrl.FORGOT_PASSWORD}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({email: emailAddress}),
        },
      );

      const data = await response.json();

      if (response.status === 200) {
        setEmailAddress('');
        Alert.alert(data.message || 'Email sent successfully');
        setLoading(false);
        navigation.navigate('Verification', {emailAddress});
      } else {
        Alert.alert(data.message || 'Error sending email');
      }
    } catch (error) {
      Alert.alert('Something went wrong. Please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{flex: 1, height: 100, padding: 15, backgroundColor: 'white'}}>
      <View style={{marginTop: 10}}>
        <View>
          <Image
            source={require('../../assets/mail-entry.jpg')}
            style={{
              width: 200,
              height: 200,
              alignSelf: 'center',
            }}
          />
        </View>
        <Text
          style={{
            color: 'black',
            fontSize: 20,
            fontFamily: 'Montserrat-Bold',
            // textAlign: 'center',
          }}>
          Forgot Password
        </Text>
        <Text
          style={{
            color: '#78716C',
            fontSize: 13,
            fontFamily: 'Montserrat-Medium',
            paddingVertical: 10,
            // textAlign: 'center',
          }}>
          Please enter your email ID to receive an OTP for resetting your
          password
        </Text>
      </View>
      <View>
        <Text
          style={{
            color: 'black',
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 13,
            marginBottom: 10,
            marginTop: 10,
          }}>
          Enter Email Address
        </Text>
        <TextInput
          placeholderTextColor="#A3A3A3"
          placeholder="example@gmail.com"
          value={emailAddress?.toLocaleLowerCase()}
          onChangeText={main => setEmailAddress(main)}
          keyboardType="email-address"
          style={{
            borderWidth: 1,
            borderColor: '#D4D4D4',
            color: 'black',
            fontSize: 13,
            borderRadius: 10,
            fontFamily: 'Montserrat-Medium',
            paddingLeft: 18,
            backgroundColor: 'white',
          }}
        />

        <TouchableOpacity
          style={{
            marginBottom: 10,
            marginTop: 15,
            backgroundColor: loading ? '#bbbbbb' : THEMECOLOR.mainColor,
            paddingVertical: 15,
            borderRadius: 10,
          }}
          onPress={loading ? null : sendMail}>
          {loading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text
              style={{
                color: 'white',
                fontFamily: 'Montserrat-SemiBold',
                fontSize: 13,
                textAlign: 'center',
              }}>
              Send
            </Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={{marginBottom: 10, marginTop: 10}}
          onPress={() => navigation.navigate('Login')}>
          <Text
            style={{
              color: '#959595',
              fontFamily: 'Montserrat-SemiBold',
              fontSize: 13,
              textAlign: 'center',
            }}>
            Back to
            <Text
              style={{
                color: THEMECOLOR.mainColor,
                fontFamily: 'Montserrat-SemiBold',
                fontSize: 13,
                textAlign: 'center',
              }}>
              {' '}
              Login
            </Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
