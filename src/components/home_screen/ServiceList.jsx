import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Pressable,
  StatusBar,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import axios from 'axios';
import { apiUrl } from '../../api-services/api-constants';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';

function ServiceList() {
  useBackHandler();
  const route = useRoute();
  const navigation = useNavigation();
  const [serviceListData, setServiceListData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchService, setSearchService] = useState('');
  const [filteredService, setFilteredService] = useState([]);

  const fetcheServiceList = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const serviceRes = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_ALL_SERVICE}`,
      );
      if (serviceRes.status === 200) {
        setServiceListData(serviceRes.data.data);
        setFilteredService(serviceRes.data.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetcheServiceList();
  }, []);

  const filterOnlyService = serviceListData.filter(
    item => item.service_name !== 'Vendor & Seller' && item.isActive === true,
  );
  useEffect(() => {
    setFilteredService(
      serviceListData.filter(
        item =>
          item.service_name !== 'Vendor & Seller' && item.isActive === true,
      ),
    );
  }, [serviceListData]);
  const handleSearch = text => {
    setSearchService(text);

    const filtered = filterOnlyService.filter(item =>
      item.service_name.toLowerCase().includes(text.toLowerCase()),
    );
    setFilteredService(filtered);
  };

  const colorPalette = [
    '#DFF5D7',
    '#E3ECFF',
    '#FFF3D6',
    '#E8E8E8',
    '#E3ECFF',
    '#FFF3D6',
    '#DFF5D7',
  ];
  console.log('serviceListData', serviceListData);

  return (
    <SafeAreaView style={{ backgroundColor: '#f3f3f3', flex: 1 }}>
      <StatusBar translucent barStyle="dark-content" />
      <View
        style={{
          padding: 15,
          backgroundColor: 'white',
          elevation: 4,
          flexDirection: 'row',
        }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign
            name="arrowleft"
            size={20}
            color="black"
            style={{ marginTop: 4 }}
          />
        </TouchableOpacity>
        <Text
          style={{
            fontFamily: 'Montserrat-Medium',
            color: 'black',
            fontSize: 18,
            marginLeft: 10,
          }}
        >
          {' '}
          Services
        </Text>
      </View>

      <ScrollView>
        <TextInput
          placeholderTextColor="#757575"
          placeholder="Search services..."
          value={searchService}
          onChangeText={handleSearch}
          style={{
            color: 'black',
            fontSize: 15,
            borderRadius: 7,
            marginHorizontal: 10,
            paddingLeft: 20,
            fontFamily: 'Montserrat-Medium',
            backgroundColor: 'white',
            borderColor: 'lightgrey',
            borderWidth: 1,
            height: 45,
            marginBottom: 10,
            marginTop: 10,
          }}
        />

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'flex-start',
            gap: 10,
            paddingHorizontal: 10,
          }}
        >
          {filteredService.map((ele, index) => (
            <Pressable
              key={`${ele._id}-${index}`}
              onPress={() =>
                navigation.navigate('ServiceCategory', {
                  serviceList: ele,
                })
              }
              style={{
                width: '48%',
                // padding: 10,
                // aspectRatio: 1.5,
                // borderRadius: 7,
                // alignItems: 'center',
                // justifyContent: 'center',
                // marginBottom: 10,
                // elevation: 1,
                // backgroundColor: 'white',
                // backgroundColor: colorPalette[index % colorPalette.length],
              }}
            >
              <Image
                source={{
                  uri: ele.service_image,
                }}
                style={{
                  // width: 60,
                  height: 300,
                  // borderRadius: 50,
                  width: '100%',
                  // height:"auto",
                  objectFit: 'cover',
                }}
              />
              {/* <Text
                style={{
                  fontSize: 13,
                  fontFamily: 'Montserrat-Bold',
                  textAlign: 'center',
                  color: '#333',
                  marginTop: 5,
                }}>
                {ele.service_name}
              </Text> */}
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default ServiceList;
