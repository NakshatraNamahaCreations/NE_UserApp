import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { apiUrl } from '../../api-services/api-constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import AntDesign from 'react-native-vector-icons/AntDesign';
import THEMECOLOR from '../../utilities/color';
// import {debounce} from 'lodash';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ServiceCategory() {
  useBackHandler();
  const route = useRoute();
  const navigation = useNavigation();
  const serviceList = route.params.serviceList || {};
  const serviceName = serviceList.service_name;
  const [serviceVendors, setServiceVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchVendor, setSearchVendor] = useState('');
  const [filteredVendor, setFilteredVendor] = useState([]);
  const [selectedRating, setSelectedRating] = useState(0);

  // const encodedServiceName = encodeURIComponent(serviceName.trim());
  // console.log('encodedServiceName', encodedServiceName);

  // const formattedServiceName = serviceName.replace(/\s+/g, '+');
  // console.log('formattedServiceName', formattedServiceName);

  const filterTypes = [
    { id: 1, name: 'All' },
    { id: 2, name: 1 },
    { id: 3, name: 2 },
    { id: 4, name: 3 },
    { id: 5, name: 4 },
    { id: 6, name: 5 },
  ];

  useEffect(() => {
    const getFetchData = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${apiUrl.BASEURL}${apiUrl.GET_SERVICES_BY_SERVICE_NAME}${serviceName}`,
        );
        if (res.status === 200) {
          setServiceVendors(res.data.data);
          setFilteredVendor(res.data.data);
        }
      } catch (error) {
        console.log('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    getFetchData();
  }, [serviceName]);

  const handleSearch = useCallback(text => {
    setSearchVendor(text);
  }, []);

  const handleFilterByRating = useCallback(value => {
    setSelectedRating(value);
  }, []);

  const filteredData = useMemo(() => {
    return serviceVendors.filter(vend => {
      const lowerCaseQuery = searchVendor?.toLowerCase();
      const averageRating =
        vend.Reviews.length > 0
          ? vend.Reviews.reduce((a, b) => a + b.ratings, 0) /
          vend.Reviews.length
          : 0;

      const matchesSearch =
        vend.shop_name?.toLowerCase().includes(lowerCaseQuery) ||
        (vend.address &&
          vend.address.length > 0 &&
          (
            vend.address[0]?.cityDownVillage?.toLowerCase() +
            vend.address[0].distric?.toLowerCase() +
            vend.address[0].state?.toLowerCase()
          ).includes(lowerCaseQuery));

      const matchesRating =
        selectedRating === 0 || averageRating >= selectedRating;

      return matchesSearch && matchesRating;
    });
  }, [searchVendor, selectedRating, serviceVendors]);

  useEffect(() => {
    setFilteredVendor(filteredData);
  }, [filteredData]);

  const ratingFilters = [
    { id: 1, name: 'All', value: 0 },
    { id: 2, name: '4★ & above', value: 4 },
    { id: 3, name: '3★ & above', value: 3 },
    { id: 4, name: '2★ & above', value: 2 },
  ];
  // working
  // useEffect(() => {
  //   const search = serviceVendors.filter(vend => {
  //     const lowerCaseQuery = searchVendor?.toLowerCase();
  //     return (
  //       vend.shop_name?.toLowerCase().includes(lowerCaseQuery) ||
  //       (vend.address &&
  //         vend.address.length > 0 &&
  //         (
  //           vend.address[0]?.cityDownVillage?.toLowerCase() +
  //           vend.address[0].distric?.toLowerCase() +
  //           vend.address[0].state?.toLowerCase()
  //         ).includes(lowerCaseQuery))
  //     );
  //   });
  //   setFilteredVendor(search);
  // }, [searchVendor]);

  console.log('selectedRating', selectedRating);

  return (
    <SafeAreaView style={{ height: '100%' }}>
      <StatusBar translucent barStyle="dark-content" />
      <View
        style={{
          padding: 15,
          backgroundColor: 'white',
          elevation: 4,
          flexDirection: 'row',
        }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign name="arrowleft" size={25} color="black" />
        </TouchableOpacity>
        <Text
          style={{
            fontFamily: 'Montserrat-Medium',
            color: 'black',
            fontSize: 18,
            marginLeft: 10,
          }}>
          {' '}
          {serviceName}
        </Text>
      </View>

      {loading ? (
        <View style={styles.overlay}>
          <ActivityIndicator size="small" color={THEMECOLOR.mainColor} />
        </View>
      ) : (
        <>
          {serviceVendors.length === 0 ? (
            <Text
              style={{
                fontFamily: 'Montserrat-Medium',
                color: 'black',
                fontSize: 15,
                textAlign: 'center',
                marginTop: 50,
              }}>
              No Services Found
            </Text>
          ) : (
            <ScrollView>
              <View style={{ marginTop: 5 }}>
                <TextInput
                  placeholderTextColor="#757575"
                  placeholder="Search service"
                  onChangeText={handleSearch}
                  style={{
                    color: 'black',
                    fontSize: 15,
                    borderRadius: 7,
                    margin: 10,
                    paddingLeft: 20,
                    fontFamily: 'Montserrat-Medium',
                    backgroundColor: 'white',
                    borderColor: 'lightgrey',
                    borderWidth: 1,
                  }}
                />
                <View style={{ flexDirection: 'row', paddingVertical: 10 }}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ marginBottom: 10 }}>
                    {ratingFilters.map(ele => {
                      const isSelected = selectedRating === ele.value;
                      return (
                        <TouchableOpacity
                          key={ele.id}
                          onPress={() => handleFilterByRating(ele.value)}
                          style={{
                            backgroundColor: isSelected
                              ? 'green'
                              : 'transparent',
                            paddingHorizontal: 15,
                            paddingVertical: 7,
                            marginHorizontal: 10,
                            borderColor: '#dcdcdc',
                            borderWidth: 1,
                            borderRadius: 20,
                          }}>
                          <Text
                            style={{
                              fontFamily: 'Montserrat-Medium',
                              color: isSelected ? 'white' : 'black',
                            }}>
                            {ele.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>

                {filteredVendor.map((ele, index) => {
                  const averageRating =
                    ele.Reviews.length > 0
                      ? ele.Reviews.reduce((a, b) => a + b.ratings, 0) /
                      ele.Reviews.length
                      : 0;
                  console.log('ele', typeof ele);
                  return (
                    <View style={{ padding: 10 }} key={ele._id}>
                      <Pressable
                        onPress={() =>
                          navigation.navigate('ServiceDetails', {
                            serviceDetails: ele,
                          })
                        }
                        style={{
                          flexDirection: 'row',
                        }}>
                        <View style={{ flex: 0.3, marginRight: 20 }}>
                          <Image
                            source={{
                              uri: ele.shop_image_or_logo,
                            }}
                            style={{
                              width: '90%',
                              height: 100,
                              borderRadius: 10,
                            }}
                          />
                        </View>
                        <View style={{ flex: 0.7, marginTop: 5 }}>
                          <Text
                            style={{
                              color: 'black',
                              fontSize: 15,
                              fontFamily: 'Montserrat-SemiBold',
                            }}>
                            {ele.shop_name}
                          </Text>
                          <View
                            style={{
                              flexDirection: 'row',
                              marginVertical: 5,
                              alignItems: 'center',
                            }}>
                            <View
                              style={{
                                backgroundColor: 'green',
                                padding: 3,
                                flexDirection: 'row',
                                borderRadius: 4,
                              }}>
                              <AntDesign name="star" color="white" size={11} />
                            </View>
                            <View>
                              <Text
                                style={{
                                  color: 'black',
                                  fontSize: 14,
                                  fontFamily: 'Montserrat-Medium',
                                  // marginTop: 3,
                                  marginLeft: 5,
                                }}>
                                {Math.round(averageRating)}
                              </Text>
                            </View>
                          </View>

                          {/* <Text
                            style={{
                              color: '#717171',
                              fontSize: 14,
                              fontFamily: 'Montserrat-Medium',
                            }}> */}
                          {/* {ele.address && ele.address.length > 0
                              ? `${ele.address[0].cityDownVillage}, 
                             ${ele.address[0].distric}, ${ele.address[0].state}`
                              : ''} */}
                          {/* {ele.address && ele.address.length > 0
                              ? `${ele.address[0].cityDownVillage}`
                              : ''}
                          </Text> */}
                        </View>
                      </Pressable>
                      <View
                        style={{
                          borderColor:
                            serviceVendors?.length - 1 === index
                              ? ''
                              : '#c4cdd5',
                          borderWidth:
                            serviceVendors?.length - 1 === index ? 0 : 0.2,
                          marginTop: 15,
                        }}></View>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
});
