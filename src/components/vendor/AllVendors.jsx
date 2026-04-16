import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {TextInput} from 'react-native';
import {Image} from 'react-native';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import {useNavigation, useRoute} from '@react-navigation/native';
import {apiUrl} from '../../api-services/api-constants';
import AntDesign from 'react-native-vector-icons/AntDesign';
import THEMECOLOR from '../../utilities/color';
import useBackHandler from '../../utilities/useBackHandler';
import axios from 'axios';
import {SafeAreaView} from 'react-native-safe-area-context';

export default function AllVendors() {
  useBackHandler();
  const navigation = useNavigation();
  const route = useRoute();
  const allNearByVendors = route.params.nearByVendors;
  const [searchVendor, setSearchVendor] = useState('');

  useEffect(() => {
    const search = allNearByVendors.filter(vend => {
      const lowerCaseQuery = searchVendor.toLowerCase();
      return (
        vend.shop_name.toLowerCase().includes(lowerCaseQuery) ||
        (vend.address &&
          vend.address.length > 0 &&
          (
            vend.address[0].cityDownVillage.toLowerCase() +
            vend.address[0].distric.toLowerCase() +
            vend.address[0].state.toLowerCase()
          ).includes(lowerCaseQuery))
      );
    });
    // setFilteredVendor(search);
  }, [searchVendor]);

  return (
    <SafeAreaView
      style={{
        flex: 1,
        height: '100%',
        backgroundColor: 'white',
      }}>
      <StatusBar translucent barStyle="dark-content" />
       <View
              style={{
                flexDirection: 'row',
                backgroundColor: 'white',
                elevation: 1,
                alignItems: 'center',
                paddingVertical: 14,
                paddingHorizontal: 10,marginVertical:10
              }}>
              <TouchableOpacity
                style={{ flex: 0.1 }}
                onPress={() => navigation.goBack()}>
               <AntDesign name="arrowleft" size={25} color="black" />
              </TouchableOpacity>
      
              <Text
                style={{
                  color: 'black',
                  fontSize: 16,
                  marginBottom: 3,
                  fontWeight:"600",
                  justifyContent:"center",textAlign:"center",
                  // fontFamily: 'Montserrat-Bold',
                  flex: 0.8,
                }}>
                {' '}
            Near By Vendors
              </Text>
              
            </View>
      <ScrollView>        
        <View
          style={{
            flexDirection: 'row',
            marginHorizontal: 10,
            flexWrap: 'wrap',
            justifyContent: 'space-between',
          }}>
          {allNearByVendors.map((ved, index) => { 
            return (
              <Pressable
                key={index}
                style={{
                  backgroundColor: '#f3f3f3',
                  borderColor: 'transparent',
                  borderWidth: 1,
                  borderRadius: 15,
                  marginBottom: 10,
                  width: '48%',
                  // elevation: 1,
                }}
                onPress={() => {
                  if (ved.profession !== 'Vendor & Seller') {
                    navigation.navigate('ServiceDetails', {
                      serviceDetails: ved,
                    });
                  } else {
                    navigation.navigate('VendorProfile', {vendorProfile: ved});
                  }
                }}>
                <View>
                  <View style={{marginTop: 10, alignItems: 'center'}}>
                    <Image
                      resizeMode="stretch"
                      style={{
                        width: 80,
                        height: 80,
                        objectFit: 'cover',
                        borderRadius: 50,
                      }}
                      source={{
                        uri: ved.shop_image_or_logo,
                      }}
                    />
                  </View>
                  <Text
                    style={{
                      fontSize: 13,
                      color: '#32B15C',
                      fontFamily: 'Montserrat-SemiBold',
                      marginTop: 10,
                      textAlign: 'center',
                      marginVertical: 10,
                    }}>
                    {ved.shop_name}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        {/* )} */}
      </ScrollView>
    </SafeAreaView>
  );
} 
