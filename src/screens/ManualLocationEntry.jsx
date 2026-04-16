import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  StatusBar,
} from 'react-native';
import Geocoder from 'react-native-geocoding';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import MapView, { Marker } from 'react-native-maps';
import THEMECOLOR from '../utilities/color';
import useBackHandler from '../utilities/useBackHandler';
import { useLocationContext } from '../utilities/UserLocation';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

function ManualLocationEntry() {
  // useBackHandler();
  const { locationData } = useLocationContext();
  const navigation = useNavigation();
  console.log('locationData in maualloacaion endtry', locationData);

  const [searchText, setSearchText] = useState('');
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [region, setRegion] = useState({
    latitude: 12.900724675418454,
    longitude: 77.52341310849678,
    latitudeDelta: 0.015,
    longitudeDelta: 0.0121,
  });
  const [markerPosition, setMarkerPosition] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = () => {
    navigation.navigate('Calender');
  };

  useEffect(() => {
    Geocoder.init('AIzaSyDLyeYKWC3vssuRVGXktAT_cY-8-qHEA_g');
  }, []);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar translucent barStyle="dark-content" />
      <View
        style={{
          flexDirection: 'row',
          padding: 10,
          backgroundColor: 'white',
          elevation: 2,
          zIndex: 111111,
        }}
      >
        <TextInput
          style={{
            height: 50,
            borderWidth: 1,
            borderColor: '#ddd',
            borderRadius: 10,
            paddingLeft: 15,
            fontSize: 14,
            backgroundColor: '#fff',
            marginBottom: 10,
            fontFamily: 'Montserrat-Medium',
          }}
          placeholder="Search Location"
          value={query}
          onChangeText={text => {
            setQuery(text);
            fetchPlaces(text);
          }}
        />

        {places.map(place => (
          <Text
            key={place.place_id}
            style={{
              padding: 10,
              borderBottomWidth: 1,
              borderBottomColor: '#ccc',
              backgroundColor: '#f9f9f9',
              fontFamily: 'Montserrat-Regular',
            }}
            onPress={() => handlePlaceSelect(place.place_id, place.description)}
          >
            {place.description}
          </Text>
        ))}
      </View>

      <MapView
        style={{
          width: '95%',
          height: '100%',
          borderRadius: 10,
          overflow: 'hidden',
        }}
        initialRegion={region}
        showsUserLocation
      >
        {markerPosition && (
          <Marker coordinate={markerPosition} title="Selected Location" />
        )}
      </MapView>
      {selectedRegion !== null && (
        <View
          style={{
            backgroundColor: 'white',
            padding: 10,
            position: 'absolute',
            bottom: 1,
            width: '100%',
            paddingTop: 20,
          }}
        >
          <View style={{ marginTop: 5, flexDirection: 'row', flex: 1 }}>
            <View style={{ flex: 0.1 }}>
              <Text
                style={{
                  fontSize: 20,
                  color: 'black',
                  fontFamily: 'Montserrat-Medium',
                }}
              >
                📍
              </Text>
            </View>
            <View style={{ flex: 0.9 }}>
              <Text
                style={{
                  fontSize: 16,
                  color: 'black',
                  fontFamily: 'Montserrat-Medium',
                }}
              >
                {selectedRegion}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={handleSubmit}
            style={{
              backgroundColor: isLoading ? 'gray' : THEMECOLOR.mainColor, // Disable color when loading
              padding: 10,
              borderRadius: 7,
              marginTop: 30,
              elevation: 3,
              marginHorizontal: 50,
            }}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text
                style={{
                  color: 'white',
                  fontSize: 15,
                  fontFamily: 'Montserrat-Medium',
                  textAlign: 'center',
                }}
              >
                Submit
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

export default ManualLocationEntry;
