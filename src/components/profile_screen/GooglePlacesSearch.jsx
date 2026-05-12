import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Dimensions,
  StatusBar,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Geocoder from 'react-native-geocoding';
import Geolocation from '@react-native-community/geolocation';
import MapView, { Marker } from 'react-native-maps';
import { useLocationContext } from '../../utilities/UserLocation';
import THEMECOLOR from '../../utilities/color';
import { useDateContext } from '../../utilities/DateSelection';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

const GOOGLE_API_KEY = 'AIzaSyDLyeYKWC3vssuRVGXktAT_cY-8-qHEA_g';

const fetchWithTimeout = (url, timeoutMs = 8000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { signal: controller.signal }).finally(() =>
    clearTimeout(timer),
  );
};

const fetchJsonWithRetry = async (url, retries = 2, timeoutMs = 8000) => {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchWithTimeout(url, timeoutMs);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise(r => setTimeout(r, 500 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
};

const deviceWidth = Dimensions.get('window').width;

const requestLocationPermission = async () => {
  if (Platform.OS !== 'android') return true;
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission',
        message:
          'We need access to your location to find your current address.',
        buttonPositive: 'OK',
        buttonNegative: 'Cancel',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (e) {
    return false;
  }
};

function ManualLocationEntry() {
  const navigation = useNavigation();
  const { setLocationData, locationData } = useLocationContext();
  const [query, setQuery] = useState('');
  const [places, setPlaces] = useState([]);
  const [region, setRegion] = useState({
    latitude: 12.900724675418454,
    longitude: 77.52341310849678,
    latitudeDelta: 0.015,
    longitudeDelta: 0.0121,
  });
  const [markerPosition, setMarkerPosition] = useState(null);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const { dateSelection } = useDateContext();
  const debounceRef = useRef(null);
  const lastQueryRef = useRef('');

  console.log('dateSelection in googlePlaceSearch', dateSelection);
  console.log('locationData in maualloacaion endtry', locationData);

  useEffect(() => {
    Geocoder.init(GOOGLE_API_KEY);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const runPlacesFetch = async text => {
    if (!text) {
      setPlaces([]);
      setSearchError('');
      return;
    }
    setIsSearching(true);
    setSearchError('');
    try {
      const data = await fetchJsonWithRetry(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
          text,
        )}&key=${GOOGLE_API_KEY}`,
      );
      if (text !== lastQueryRef.current) return;
      if (data.status === 'OK' || data.status === 'ZERO_RESULTS') {
        setPlaces(data.predictions || []);
      } else {
        setPlaces([]);
        setSearchError(data.error_message || 'Unable to load suggestions.');
      }
    } catch (err) {
      console.log('Autocomplete error:', err);
      if (text === lastQueryRef.current) {
        setPlaces([]);
        setSearchError('Network issue. Please retry.');
      }
    } finally {
      if (text === lastQueryRef.current) setIsSearching(false);
    }
  };

  const fetchPlaces = text => {
    lastQueryRef.current = text;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runPlacesFetch(text), 350);
  };

  const handlePlaceSelect = async (placeId, description) => {
    setIsSearching(true);
    setSearchError('');
    try {
      const data = await fetchJsonWithRetry(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${GOOGLE_API_KEY}`,
      );
      if (data.status === 'OK') {
        const { lat, lng } = data.result.geometry.location;
        setMarkerPosition({ latitude: lat, longitude: lng });
        setRegion({ ...region, latitude: lat, longitude: lng });
        setSelectedAddress(description);
        setPlaces([]);
        setQuery(description);
      } else {
        setSearchError(data.error_message || 'Could not load place details.');
      }
    } catch (err) {
      console.log('Place details error:', err);
      setSearchError('Network issue. Please retry.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleUseCurrentLocation = async () => {
    const ok = await requestLocationPermission();
    if (!ok) {
      setSearchError('Location permission denied.');
      return;
    }
    setIsSearching(true);
    setSearchError('');
    Geolocation.getCurrentPosition(
      async pos => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await Geocoder.from(latitude, longitude);
          const address =
            res.results?.[0]?.formatted_address || 'Current location';
          setMarkerPosition({ latitude, longitude });
          setRegion(prev => ({ ...prev, latitude, longitude }));
          setSelectedAddress(address);
          setQuery(address);
          setPlaces([]);
          lastQueryRef.current = address;
        } catch (err) {
          console.log('Reverse geocode error:', err);
          setSearchError('Could not resolve your address.');
        } finally {
          setIsSearching(false);
        }
      },
      err => {
        console.log('Geolocation error:', err);
        setIsSearching(false);
        setSearchError(err.message || 'Could not get your location.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  };

  const handleSubmit = () => {
    setIsLoading(true);
    setLocationData({
      address: selectedAddress,
      latitude: markerPosition.latitude,
      longitude: markerPosition.longitude,
      markerCoordinate: {
        latitude: markerPosition.latitude,
        longitude: markerPosition.longitude,
      },
    });

    setTimeout(() => {
      setIsLoading(false);
      navigation.navigate(dateSelection === null ? 'Calender' : 'BottomTab');
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent barStyle="dark-content" />
      <View style={styles.searchContainer}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {locationData !== null && (
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ marginRight: 10 }}
            >
              <Ionicons name="arrow-back" color="black" size={20} />
            </TouchableOpacity>
          )}
          <TextInput
            style={styles.input}
            placeholder="Search Location"
            placeholderTextColor="#646464"
            value={query}
            onChangeText={text => {
              setQuery(text);
              fetchPlaces(text);
            }}
          />
        </View>
        {/* <TouchableOpacity
          onPress={handleUseCurrentLocation}
          style={styles.currentLocationButton}
          disabled={isSearching}
        >
          <Ionicons
            name="locate"
            size={18}
            color={THEMECOLOR.mainColor}
            style={{ marginRight: 8 }}
          />
          <Text style={styles.currentLocationText}>Use my current location</Text>
        </TouchableOpacity>
        {isSearching && (
          <View
            style={{ padding: 8, flexDirection: 'row', alignItems: 'center' }}
          >
            <ActivityIndicator size="small" color={THEMECOLOR.mainColor} />
            <Text
              style={{
                marginLeft: 8,
                color: '#646464',
                fontFamily: 'Montserrat-Medium',
              }}
            >
              Searching...
            </Text>
          </View>
        )}
        {!!searchError && (
          <TouchableOpacity onPress={() => runPlacesFetch(query)}>
            <Text
              style={{
                padding: 8,
                color: '#f44336',
                fontFamily: 'Montserrat-Medium',
              }}
            >
              {searchError} Tap to retry.
            </Text>
          </TouchableOpacity>
        )} */}
        {places.map(place => (
          <Text
            key={place.place_id}
            style={styles.placeItem}
            onPress={() => handlePlaceSelect(place.place_id, place.description)}
          >
            {place.description}
          </Text>
        ))}
      </View>

      <MapView style={styles.map} region={region} showsUserLocation>
        {markerPosition && (
          <Marker coordinate={markerPosition} title="Selected Location" />
        )}
      </MapView>

      {selectedAddress !== '' && (
        <View style={styles.submitContainer}>
          <Text style={styles.addressText}>📍 {selectedAddress}</Text>
          <TouchableOpacity
            onPress={handleSubmit}
            style={[
              styles.submitButton,
              isLoading && { backgroundColor: 'gray' },
            ]}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.submitText}>Submit</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

export default ManualLocationEntry;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    padding: 10,
    backgroundColor: 'white',
    elevation: 3,
    zIndex: 10,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingLeft: 15,
    backgroundColor: '#fff',
    fontFamily: 'Montserrat-Medium',
    fontSize: 14,
    width: deviceWidth - 50,
  },
  placeItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    backgroundColor: '#f9f9f9',
    fontFamily: 'Montserrat-Medium',
  },
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  currentLocationText: {
    color: THEMECOLOR.mainColor,
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
  },
  map: {
    flex: 1,
  },
  submitContainer: {
    backgroundColor: 'white',
    padding: 15,
    position: 'absolute',
    bottom: 0,
    width: '100%',
  },
  addressText: {
    fontSize: 16,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
  },
  submitButton: {
    backgroundColor: THEMECOLOR.mainColor,
    padding: 10,
    borderRadius: 7,
    marginTop: 15,
    elevation: 3,
    marginHorizontal: 50,
  },
  submitText: {
    color: 'white',
    fontSize: 15,
    fontFamily: 'Montserrat-Medium',
    textAlign: 'center',
  },
});
