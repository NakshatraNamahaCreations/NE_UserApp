// AddressList.js
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  StatusBar,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { ActivityIndicator, RadioButton } from 'react-native-paper';
import axios from 'axios';
import { apiUrl } from '../../api-services/api-constants';
import { useUserContext } from '../../utilities/UserContext';
import { useAddressContext } from '../../utilities/AddressContext';
import THEMECOLOR from '../../utilities/color';
import useBackHandler from '../../utilities/useBackHandler'; // Keep only if needed on THIS screen
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import { useLocationContext } from '../../utilities/UserLocation';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AddressList() {
  // ✅ Only keep useBackHandler here if you want exit confirmation on THIS screen
  // If you don't want app to exit from here, remove the line below
  // useBackHandler(); // ⚠️ Optional — remove if not needed

  const navigation = useNavigation();
  const [selectedAddress, setSelectedAddress] = useState(null);
  const { userDataFromContext, setUserDataFromContext } = useUserContext();
  const { setAddressDataContext } = useAddressContext();
  const [loading, setLoading] = useState(false);
  const { locationData } = useLocationContext();



  // ✅ Safe current location object
  const currentLocation = locationData?.markerCoordinate
    ? {
      id: uuidv4(),
      latitude: locationData.markerCoordinate.latitude,
      longitude: locationData.markerCoordinate.longitude,
      latitudeDelta: 0.015,
      longitudeDelta: 0.0121,
      selected_region: locationData.address || 'Current Location',
    }
    : null;

  const handleAddressSelect = (address) => {
    setSelectedAddress(address);
    setAddressDataContext(address);
    setTimeout(() => navigation.goBack(), 100);
  };

  const getProfile = async () => {
    if (!userDataFromContext?._id) return;
    setLoading(true);
    try {
      const userRes = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_USER_PROFILE}${userDataFromContext._id}`
      );
      if (userRes.status === 200) {
        setUserDataFromContext(userRes.data);
      }
    } catch (error) {
      console.error('Profile fetch error:', error);
      Alert.alert('Error', 'Failed to load addresses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfile();
  }, [userDataFromContext?._id]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="small" color={THEMECOLOR.mainColor} />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ backgroundColor: 'white', flex: 1 }}>
      <StatusBar translucent barStyle="dark-content" />
      <Text
        style={{
          fontSize: 15,
          color: 'black',
          textAlign: 'left',
          padding: 10,
          fontFamily: 'Montserrat-Bold',
          marginTop: 10,
        }}>
        Saved Address
      </Text>

      <ScrollView>
        <View style={{ margin: 10, marginTop: 10 }}>
          {userDataFromContext?.saved_address?.map((addr, index) => (
            // <View
            //   key={addr.id || index}
            //   style={{ flexDirection: 'row', marginBottom: 10, alignItems: 'center' }}>
            //   <View 
            //   style={{ flex: 0.1, 
              
            //   backgroundColor:"yellow"}}>
            //   <RadioButton
            //     value="default"                
            //     status={selectedAddress?.id === addr.id ? 'checked' : 'unchecked'}
            //     onPress={() => handleAddressSelect(addr)}
            
            //   />
            //   </View>
            //   <View style={{ flex: 0.9 }}>
            //     <Text style={{ fontFamily: 'Montserrat-Medium', color: '#595959',
            //        fontSize: 12 ,marginLeft:5}}>
            //     {addr.selected_region}
            //     </Text>
            //   </View>
            // </View>

            <View
  key={addr.id || index}
  style={{
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'center',
  }}
>   
    <RadioButton.Android
      value="default"
      status={selectedAddress?.id === addr.id ? 'checked' : 'unchecked'}
      onPress={() => handleAddressSelect(addr)}
      color="#86198F"
      uncheckedColor="#86198F"
    />
  <View style={{ flex: 1 }}>
    <Text
      style={{
        fontFamily: 'Montserrat-Medium',
        color: '#595959',
        fontSize: 12,
        marginLeft: 5,
      }}
    >
      {addr.selected_region}
    </Text>
  </View>
</View>
))}
</View>

        {/* Add New Address */}
        <TouchableOpacity
          style={{
            marginBottom: 10,
            marginTop: 15,
            padding: 8,
            borderRadius: 10,
            borderColor: THEMECOLOR.mainColor,
            borderWidth: 1,
            borderStyle: 'dashed',
            marginHorizontal: 30,
          }}
          onPress={() => navigation.navigate('Add Address')}>
          <Text
            style={{
              fontFamily: 'Montserrat-Medium',
              color: THEMECOLOR.mainColor,
              fontSize: 13,
              textAlign: 'center',
            }}>
            <FontAwesome6 name="plus" size={15} color={THEMECOLOR.mainColor} /> Add new address
          </Text>
        </TouchableOpacity>

        {/* Use Current Location — only if available */}
        {currentLocation ? (
          <TouchableOpacity
            style={{
              marginBottom: 10,
              marginTop: 15,
              padding: 8,
              borderRadius: 10,
              borderColor: THEMECOLOR.mainColor,
              borderWidth: 1,
              borderStyle: 'dashed',
              marginHorizontal: 30,
            }}
            onPress={() => handleAddressSelect(currentLocation)}>
            <Text
              style={{
                fontFamily: 'Montserrat-Medium',
                color: THEMECOLOR.mainColor,
                fontSize: 13,
                textAlign: 'center',
              }}>
              <FontAwesome6
                name="location-crosshairs"
                size={15}
                color={THEMECOLOR.mainColor}
              />{' '}
              Use My Current Location
            </Text>
          </TouchableOpacity>
        ) : (
          <Text
            style={{
              textAlign: 'center',
              color: 'gray',
              marginHorizontal: 30,
              marginTop: 15,
              fontStyle: 'italic',
            }}>
            Current location not available
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}