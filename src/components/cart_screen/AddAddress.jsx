import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StatusBar, 
} from 'react-native';
import Geocoder from 'react-native-geocoding';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { useNavigation } from '@react-navigation/native';
import { useUserContext } from '../../utilities/UserContext';
import { apiUrl } from '../../api-services/api-constants';
import THEMECOLOR from '../../utilities/color';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
// 🔹 Import react-native-maps
import MapView, { Marker } from 'react-native-maps';
import { useLocationContext } from '../../utilities/UserLocation';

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

export default function AddAddress() {
  useBackHandler();
  const navigation = useNavigation();
  const { userDataFromContext, setUserDataFromContext } = useUserContext();
  const { locationData } = useLocationContext(null);
  const [query, setQuery] = useState('');
  const [places, setPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const debounceRef = useRef(null);
  const lastQueryRef = useRef('');


  const currLocation = {
    latitude: locationData?.markerCoordinate?.latitude ?? 12.9716,
    longitude: locationData?.markerCoordinate?.longitude ?? 77.5946,
  };
  useEffect(() => {
    Geocoder.init(GOOGLE_API_KEY);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const runPlacesFetch = async (text) => {
    if (!text) {
      setPlaces([]);
      setSearchError('');
      return;
    }
    setIsSearching(true);
    setSearchError('');
    try {
      const data = await fetchJsonWithRetry(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(text)}&key=${GOOGLE_API_KEY}`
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

  const fetchPlaces = (text) => {
    lastQueryRef.current = text;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runPlacesFetch(text), 350);
  };

  console.log("selectedPlace", selectedPlace);

  const handlePlaceSelect = async (placeId, description) => {
    setIsSearching(true);
    setSearchError('');
    try {
      const data = await fetchJsonWithRetry(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${GOOGLE_API_KEY}`
      );
      if (data.status === 'OK') {
        const { lat, lng } = data.result.geometry.location;

        setSelectedPlace({
          address: description,
          latitude: lat,
          longitude: lng,
        });
        setQuery(description);
        setPlaces([]);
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

  // 🔹 Save address to backend
  const addAddress = async () => {
    if (!selectedPlace) {
      Alert.alert('Please select a location');
      return;
    }

    setIsLoading(true);
    const uniqueKey = uuidv4();
    const formattedData = {
      id: uniqueKey,
      selected_region: selectedPlace.address,
      latitude: selectedPlace.latitude,
      longitude: selectedPlace.longitude,
      latitudeDelta: 0.015,
      longitudeDelta: 0.0121,
    };

    try {
      const response = await axios.put(
        `${apiUrl.BASEURL}${apiUrl.ADD_ADDRESS}${userDataFromContext?._id}`,
        { saved_address: formattedData }
      );

      if (response.status === 200) {
        Alert.alert(response.data.message || 'Address saved successfully');
        setUserDataFromContext(response.data.user);
        navigation.goBack();
      } else {
        Alert.alert('Error', 'Failed to add the address. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred while adding the address.');
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent barStyle="dark-content" />
      <View
        style={{
          backgroundColor: 'white',
          elevation: 2,
          shadowOpacity: 0,
          borderBottomWidth: 0,
          borderBottomColor: 'transparent',
          paddingVertical: 10,
          paddingHorizontal: 10,
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}>
          <TouchableOpacity
            style={{ marginRight: 25 }}
            onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={23} color="black" />
          </TouchableOpacity>

          <Text style={{ fontFamily: "Montserrat-SemiBold", fontSize: 17, color: 'black' }}>
            Add New Address
          </Text>
        </View>
      </View>
      {/* 🔍 Search Section */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.input}
          placeholder="Search Location"
          placeholderTextColor="gray"
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            fetchPlaces(text);
          }}
        />
        {isSearching && (
          <View style={{ padding: 8, flexDirection: 'row', alignItems: 'center' }}>
            <ActivityIndicator size="small" color={THEMECOLOR.mainColor} />
            <Text style={{ marginLeft: 8, color: '#646464', fontFamily: 'Montserrat-Medium' }}>
              Searching...
            </Text>
          </View>
        )}
        {!!searchError && (
          <TouchableOpacity onPress={() => runPlacesFetch(query)}>
            <Text style={{ padding: 8, color: '#f44336', fontFamily: 'Montserrat-Medium' }}>
              {searchError} Tap to retry.
            </Text>
          </TouchableOpacity>
        )}
        <ScrollView style={styles.dropdown} keyboardShouldPersistTaps="handled">
          {places.map((place) => (
            <TouchableOpacity
              key={place.place_id}
              onPress={() =>
                handlePlaceSelect(place.place_id, place.description)
              }
            >
              <Text style={styles.placeItem}>{place.description}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 🗺️ Map Section using react-native-maps */}

      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: selectedPlace?.latitude || currLocation.latitude,   // Default: Chennai
            longitude: selectedPlace?.longitude || currLocation.longitude,
            latitudeDelta: 0.015,
            longitudeDelta: 0.0121,
          }}
          zoomEnabled={true}
          scrollEnabled={true}
          pitchEnabled={false}
          rotateEnabled={false}
        >
          {selectedPlace && (
            <Marker
              coordinate={{
                latitude: selectedPlace.latitude,
                longitude: selectedPlace.longitude,
              }}
              title="Selected Location"
              description={selectedPlace.address}
            />
          )}
        </MapView>
        {selectedPlace && <View style={styles.submitContainer}>
          <Text style={styles.addressText}>📍 {selectedPlace.address || ""}</Text>
          <TouchableOpacity
            onPress={addAddress}
            style={[
              styles.submitButton,
              isLoading && { backgroundColor: 'gray' },
            ]}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.submitText}>Save Location</Text>
            )}
          </TouchableOpacity>
        </View>
        }
      </View>

    </SafeAreaView>
  );
}

/* --------------------- Styles --------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffffff',
  },
  searchContainer: {
    padding: 10,
    zIndex: 10,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingLeft: 15,
    backgroundColor: 'white',
    fontFamily: 'Montserrat-Medium',
  },
  dropdown: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginTop: 5,
    elevation: 2,
    // maxHeight: 180,
  },
  placeItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    fontFamily: 'Montserrat-Medium',
  },
  mapContainer: {
    alignItems: 'center',
    flex: 1,
  },
  map: {
    width: '95%',
    height: "100%",
    borderRadius: 10,
    overflow: 'hidden',
  },
  addressText: {
    fontSize: 16,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
  },
  submitContainer: {
    backgroundColor: 'white',
    padding: 15,
    position: 'absolute',
    bottom: 0,
    width: '100%',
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

