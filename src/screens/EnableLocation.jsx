import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  PermissionsAndroid,
  Alert,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
  BackHandler,
  StatusBar,
  Platform,
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import Geocoder from 'react-native-geocoding';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LocationServicesDialogBox from 'react-native-android-location-services-dialog-box';
import THEMECOLOR from '../utilities/color';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useLocationContext } from '../utilities/UserLocation';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Linking } from 'react-native';

Geocoder.init('AIzaSyBF48uqsKVyp9P2NlDX-heBJksvvT_8Cqk');

Geolocation.setRNConfiguration({
  skipPermissionRequests: false,
  authorizationLevel: 'whenInUse',
});

function EnableLocation({ navigation }) {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [errorText, setErrorText] = useState('');
  const { locationData, setLocationData } = useLocationContext();

  const now = () => new Date().toISOString();

  useEffect(() => {
    const backAction = () => {
      console.log('Back button pressed');
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    checkAndRequestLocation();
  }, []);

  const checkAndRequestLocation = async () => {
    try {
      const locationPermissionGranted = await requestLocationPermission();
      if (locationPermissionGranted) {
        checkLocationServices();
      } else {
        setErrorText(
          'Location permission denied. Please grant permission or enter manually.',
        );
        setIsModalVisible(false);
      }
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      setErrorText('Unable to request location. Please retry.');
      setIsModalVisible(false);
    }
  };

const requestLocationPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'This app needs access to your location.',
          buttonPositive: 'OK',
          buttonNegative: 'Cancel',
        },
      );

      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
      }

      Alert.alert('Permission Denied', 'Location permission is required.');
      return false;
    }

    if (Platform.OS === 'ios') {
      return await new Promise(resolve => {
        Geolocation.requestAuthorization(
          () => {
            console.log('iOS location permission granted');
            resolve(true);
          },
          error => {
            console.log('iOS location permission error:', error);

            if (error?.code === 1) {
              Alert.alert(
                'Permission Denied',
                'Please enable location permission from iPhone Settings.',
              );
            } else {
              Alert.alert(
                'Location Error',
                error?.message || 'Unable to request location permission.',
              );
            }

            resolve(false);
          },
        );
      });
    }

    return false;
  } catch (err) {
    console.warn('Error checking location permissions:', err);
    return false;
  }
};

  const checkLocationServices = async () => {
    try {
      if (Platform.OS === 'android') {
        const response =
          await LocationServicesDialogBox.checkLocationServicesIsEnabled({
            message: `
            <div style="
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
              background-color: #424242;
              color: white;
              padding: 20px;
              border-radius: 50px;
              font-family: Arial, sans-serif;
            ">
              <p style="font-size: 16px; text-align: center; margin: 0; line-height: 1.5;">
                For a better experience, your device will need to use <strong>Location Accuracy</strong>.
              </p>
            </div>
          `,
            ok: 'Turn on',
            cancel: 'No thanks',
          });

        if (response && response.status === 'enabled') {
          await AsyncStorage.setItem('locationEnabled', 'true');
          getLocation();
        } else {
          await AsyncStorage.setItem('locationEnabled', 'false');
          navigation.navigate('ManualLocationEntry');
        }
      } else {
        // iOS
        getLocation();
      }
    } catch (error) {
      console.error('Location services check failed:', error);
      navigation.navigate('ManualLocationEntry');
    }
  };

  const resolveAddress = async (latitude, longitude) => {
    try {
      const geo = await Geocoder.from(latitude, longitude);
      return geo.results?.[0]?.formatted_address || 'Address not found';
    } catch (e) {
      console.log('Geocoding error:', e);
      return 'Address not found';
    }
  };

  const tryGetPosition = options =>
    new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(resolve, reject, options);
    });

  const getLocation = async () => {
    setIsModalVisible(true);
    setErrorText('');

    try {
      let position;
      try {
        position = await tryGetPosition({
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        });
      } catch (highAccErr) {
        console.log('High-accuracy failed, retrying low-accuracy:', highAccErr);
        position = await tryGetPosition({
          enableHighAccuracy: false,
          timeout: 20000,
          maximumAge: 60000,
        });
      }

      const { latitude, longitude } = position.coords;
      const fetchedAddress = await resolveAddress(latitude, longitude);

      setLocationData({
        address: fetchedAddress,
        markerCoordinate: { latitude, longitude },
      });

      setIsModalVisible(false);
      navigation.navigate('Calender');
    } catch (error) {
      console.log('Location error:', error);
      const msg =
        error?.code === 3
          ? 'Location request timed out. Please retry or enter manually.'
          : error?.code === 2
            ? 'Location unavailable. Check GPS and retry.'
            : error?.code === 1
              ? 'Permission denied. Enable location in Settings.'
              : error?.message || 'Unable to fetch location. Please retry.';
      setErrorText(msg);
      setIsModalVisible(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent barStyle="dark-content" />
      <View style={{ marginBottom: 20 }}>
        <Image source={require('../../assets/LocationMarker.gif')} />
        <Text style={styles.addressText}>
          {locationData?.address || 'Fetching address...'}
        </Text>

        {errorText ? (
          <>
            <Text style={styles.errorText}>{errorText}</Text>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 10,
              }}
              onPress={checkAndRequestLocation}
            >
              <Ionicons name="reload" color="blue" size={18} />
              <Text style={styles.retryText}> Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                marginTop: 10,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={() => navigation.navigate('ManualLocationEntry')}
            >
              <Text style={styles.retryText}>Enter location manually</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                marginTop: 10,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={() => Linking.openSettings()}
            >
              <Text style={styles.retryText}>Open Settings</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </View>
      {isModalVisible && (
        <ActivityIndicator size="small" color={THEMECOLOR.mainColor} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  addressText: {
    padding: 5,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
    textAlign: 'center',
    fontSize: 14,
    marginTop: 20,
    marginHorizontal: 20,
  },
  errorText: {
    fontSize: 14,
    color: 'red',
    fontFamily: 'Montserrat-Medium',
    textAlign: 'center',
    marginTop: 10,
  },
  retryText: {
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
    color: 'blue',
    textAlign: 'center',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialogBox: {
    backgroundColor: '#424242',
    padding: 20,
    borderRadius: 20,
    width: 280,
    alignItems: 'center',
  },
  messageText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Arial',
    marginBottom: 20,
  },
  boldText: {
    fontWeight: 'bold',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  cancelBtn: {
    color: '#fff',
    padding: 10,
    marginRight: 20,
  },
  okBtn: {
    color: '#fff',
    padding: 10,
    fontWeight: 'bold',
  },
});

export default EnableLocation;
