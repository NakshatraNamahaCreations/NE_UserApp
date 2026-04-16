import { View, Text, Animated, Image, StatusBar } from 'react-native';
import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { apiUrl } from '../api-services/api-constants';
import axios from 'axios';
import { useUserContext } from '../utilities/UserContext';
import DeviceInfo from 'react-native-device-info';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocationContext } from '../utilities/UserLocation';
// import Video from 'react-native-video';

const SplashScreen2 = () => {
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const { setUserDataFromContext } = useUserContext();
  const [fadeAnim] = useState(new Animated.Value(0));
      const { setLocationData} = useLocationContext();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 3500,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  useEffect(() => {
    const getUserData = async () => {
      try {
        const userData = await AsyncStorage.getItem('user');
        setUser(userData ? JSON.parse(userData) : null);
      } catch (error) {
        console.error('Failed to load user data', error);
      }
    };
    getUserData();
  }, []);

  const getProfile = async () => {
    try {
      const userRes = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_USER_PROFILE}${user._id}`,
      );
      if (userRes.status === 200) {
        setUserDataFromContext(userRes.data);
      }
    } catch (error) {
      console.log('error', error);
    }
  };
  useEffect(() => {
    if (user?._id) {
      getProfile();
    }
  }, [user?._id]);

  const checkLocationEnabled = async () => {
    try {
      const isLocationEnabled = await DeviceInfo.isLocationEnabled();
      if (isLocationEnabled) {
        // remove
        // setLocationData({
        //     address: "1st floor, Darshan Plaza, Dwaraka Nagar, Banashankari 6th Stage 1st Block, Channasandra, Rajarajeshwari Nagar, Bengaluru, Karnataka 560098, India",
        //     markerCoordinate: {latitude:12.900526, longitude:77.5231878},
        //   });  
            //commanding the line becuase of location is not fetching the data
        navigation.navigate('Enable Location'); 
      } 
    } catch (error) {
      console.error('Error checking location services', error);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (user) {
        checkLocationEnabled();
      } else {
        navigation.navigate('GetStarted');
      }
    }, 2000); //change to 10sec (10000)
    return () => clearTimeout(timer);
  }, [user, navigation]);
  ///////////////////////////////////////////////////////////////////
  // .......................
  // working
  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     navigation.navigate('GetStarted');
  //   }, 3000);
  //   return () => clearTimeout(timer);
  // }, [navigation]);

  // const background = require('../../assets/02.mp4');

  return (
    <SafeAreaView
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
        // paddingHorizontal: 20,
        // backgroundColor: '#FAE8FF',
        // justifyContent: 'center',
        // alignItems: 'center',
      }}>
      <StatusBar translucent backgroundColor="white" barStyle="dark-content" />
      {/* <Video
        source={background}
        // onBuffer={onBuffer}
        // onError={onError}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          // height: '100%',
        }}
        resizeMode="stretch"
        repeat={false}
      /> */}
      <Animated.View
        style={{
          opacity: fadeAnim,
        }}>
        <View
          style={{
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Image
            source={require('../../assets/nithyaevent-round-2.jpeg')}
            style={{
              width: 200,
              marginVertical: 15,
              height: 150,
              resizeMode: 'center',
            }}
          />
          {/* <Image
            source={require('../../assets/Nithya-Event.png')}
            style={{width: 200, resizeMode: 'contain'}}
          /> */}
        </View>
        {/* <Text
          style={{
            color: '#E879F9',
            fontSize: 16,
            fontFamily: 'Montserrat-Medium',
            lineHeight: 30.8,
            letterSpacing: 0.2,
            wordWrap: 'break-word',
            marginTop: 10,
          }}>
          Stop thinking lets Connect....
        </Text> */}
      </Animated.View>
    </SafeAreaView>
  );
};

export default SplashScreen2;
