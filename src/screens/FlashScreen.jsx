import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import React, { useEffect, useState } from 'react';

import { GoogleSignin } from '@react-native-google-signin/google-signin';

GOOGLE_WEB_CLIENT_ID =
  '810184338477-ok3ejlsjmaituih68ikep8tk78mvabbc.apps.googleusercontent.com';
GOOGLE_ANRD_CLIENT_ID =
  '810184338477-ok3ejlsjmaituih68ikep8tk78mvabbc.apps.googleusercontent.com';
// GoogleSignin.configure({
//   webClientId: GOOGLE_WEB_CLIENT_ID,
//   scopes: ['profile', 'email'],
//   offlineAccess: true,
// });

const width = Dimensions.get('window').width;
export default function FlashScreen({ navigation }) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      // navigation.navigate('BottomTab');
      // navigation.navigate('Login');
    }, 1000);
  }, []);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId:
        // GOOGLE_ANRD_CLIENT_ID,
        '810184338477-pmsdub9rnjnfuki59auk38m0ktcl5u2v.apps.googleusercontent.com', // client ID of type WEB
    });
  }, []);

  // const background = require('../../assets/background.mp4');

  // Define onBuffer and onError callbacks
  const onBuffer = () => {
    // Handle buffering
  };

  const onError = error => {
    // Handle error
    console.log(error);
  };

  // async function onGoogleButtonPress() {
  //   try {
  //     await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});

  //     const {idToken} = await GoogleSignin.signIn();

  //     console.log('idToken', idToken);
  //     console.log('User account fetched');

  //     const googleCredential = auth.GoogleAuthProvider.credential(idToken);

  //     return auth().signInWithCredential(googleCredential);
  //   } catch (error) {
  //     console.error({error});
  //   }
  // }

  // async function onGoogleButtonPress() {
  //   // Check if your device supports Google Play
  //   await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
  //   // Get the users ID token
  //   const signInResult = await GoogleSignin.signIn();

  //   // Try the new style of google-sign in result, from v13+ of that module
  //   idToken = signInResult.data?.idToken;
  //   if (!idToken) {
  //     // if you are using older versions of google-signin, try old style result
  //     idToken = signInResult.idToken;
  //   }
  //   if (!idToken) {
  //     throw new Error('No ID token found');
  //   }

  //   // Create a Google credential with the token
  //   const googleCredential = auth.GoogleAuthProvider.credential(
  //     signInResult.data.idToken,
  //   );

  //   // Sign-in the user with the credential
  //   return auth().signInWithCredential(googleCredential);
  // }

  const [onGoogleUser, setOnGoogleUser] = useState(null);
  const GoogleLogin = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      console.log('User Info:', typeof userInfo);
      setOnGoogleUser(userInfo.data);
      return userInfo;
    } catch (error) {
      console.error('Google Sign-In Error:', error);
    }
  };
  console.log('onGoogleUser', onGoogleUser);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const response = await GoogleLogin();
      const { idToken, user } = response;
      console.log('idToken, user', idToken, user);

      if (idToken) {
        const resp = await authAPI.validateToken({
          token: idToken,
          email: user.email,
        });

        console.log('resp', resp);
        // await handlePostLoginData(resp.data);
      }
    } catch (apiError) {
      setError(
        apiError?.response?.data?.error?.message || 'Something went wrong',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f5f5f5' }}>
      {/* <Video
        source={background}
        onBuffer={onBuffer}
        onError={onError}
        style={styles.backgroundVideo}
        resizeMode="cover"
        repeat={true}
      /> */}
      {/* <View style={styles.overlay}></View> */}
      {/* <View style={{position: 'absolute', zIndex: 2, top: '21%', padding: 20}}> */}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {/* <Image
            source={require('../../assets/logo.png')}
            style={{
              width: '100%',
              height: 50,
              marginTop: 10,
              backgroundColor: 'white',
            }}
          /> */}
        <Text
          style={{
            color: 'white',
            fontSize: 20,
            marginLeft: 10,
            // fontWeight: '400',
            marginTop: 15,
            fontFamily: 'Montserrat-Medium',
          }}>
          WELCOME TO NITHYAEVENT
        </Text>
      </View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: 40,
        }}>
        <TouchableOpacity
          style={{
            backgroundColor: '#9a9a9a',
            width: '100%',
            borderRadius: 50,
            // borderWidth: 1,
            borderColor: 'transparent',
            paddingTop: 10,
            paddingBottom: 10,
          }}
          onPress={() => {
            navigation.navigate('Register');
          }}>
          <Text
            style={{
              color: 'black',
              textAlign: 'center',
              fontSize: 16,
              // fontWeight: '700',
              fontFamily: 'Montserrat-Medium',
            }}>
            Register
          </Text>
        </TouchableOpacity>
      </View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: 10,
        }}>
        <TouchableOpacity
          style={{
            backgroundColor: 'transparent',
            width: '100%',
            borderRadius: 50,
            borderWidth: 1,
            borderColor: 'white',
            paddingTop: 10,
            paddingBottom: 10,
            elevation: 2,
          }}
          onPress={() => {
            navigation.navigate('Login');
          }}>
          <Text
            style={{
              color: 'white',
              textAlign: 'center',
              fontSize: 16,
              // fontWeight: '700',
              fontFamily: 'Montserrat-Medium',
            }}>
            Log in
          </Text>
        </TouchableOpacity>
      </View>
      <View style={{ marginTop: 30 }}>
        <Text
          style={{
            color: 'white',
            fontSize: 15,
            fontFamily: 'Montserrat-Medium',
          }}>
          Or continue with:
        </Text>
      </View>
      <View
        style={{
          marginTop: 10,
          flexDirection: 'row',
          justifyContent: 'center',
        }}>
        <TouchableOpacity>
          <Image
            source={require('../../assets/facebook.png')}
            style={{ width: 53, height: 53, borderRadius: 5 }}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleGoogleLogin}>
          <Image
            source={require('../../assets/search.png')}
            style={{ width: 50, height: 50, borderRadius: 5, marginLeft: 35 }}
          />
        </TouchableOpacity>
      </View>
      {/* <View style={{marginTop: 0}}>
          <View style={styles.textContainer}>
            <Text style={styles.text}>
              By registering you are accepting our{' '}
              <Text style={styles.link}>terms of use</Text> and{' '}
              <Text style={styles.link}>privacy policy</Text>.
            </Text>
          </View>
        </View> */}
      {/* </View> */}
    </View>
  );
}

const styles = StyleSheet.create({
  backgroundVideo: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  textContainer: {
    position: 'absolute',
    top: 50,
    borderRadius: 10,
  },
  text: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Montserrat-Medium',
  },
  link: {
    textDecorationLine: 'underline',
    textDecorationColor: 'white',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'black',
    opacity: 0.3, // Change this value to adjust the opacity
  },
});
