import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Pressable,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import axios from 'axios';
import {ServiceLoader} from '../Loaders/ContentLoader';
import {apiUrl} from '../../api-services/api-constants';
import Fontisto from 'react-native-vector-icons/Fontisto';
import Feather from 'react-native-vector-icons/Feather';

export default function Service({refreshKey}) {
  const navigation = useNavigation();
  const [serviceListData, setServiceListData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetcheServiceList = async pageNumber => {
    try {
      const serviceRes = await axios.get(
        // `${apiUrl.BASEURL}${apiUrl.GET_ALL_SERVICE}?page=${pageNumber}&limit=3`,
        `${apiUrl.BASEURL}${apiUrl.GET_ALL_SERVICE}`,
      );
      if (serviceRes.status === 200) {
        setServiceListData(pre => [...pre, ...serviceRes.data.data]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetcheServiceList();
  }, [refreshKey]);
  // console.log('serviceListData', serviceListData);

  const colorPalette = ['#DFF5D7', '#E3ECFF', '#FFF3D6', '#E8E8E8'];
  // const tempraroryicon = [
  //   {
  //     id: 1,
  //     icon: require('../../../assets'),
  //   },
  //   {
  //     id: 2,
  //     icon: require('../../../assets'),
  //   },
  //   {
  //     id: 3,
  //     icon: require('../../../assets'),
  //   },
  // ];

  const renderServiceList = useCallback(({item, index}) => {
    if (item.type === 'see_more') {
      return (
        // <TouchableOpacity
        //   style={styles.seeMoreContainer}
        //   onPress={() =>
        //     navigation.navigate('ServiceList', {
        //       serviceList: serviceListData,
        //     })
        //   }>
        //   <Feather name="more-horizontal" size={23} color="black" />
        //   <Text style={styles.seeMoreText}> See More</Text>
        // </TouchableOpacity>
        <></>
      );
    }
    return (
      <Pressable
        onPress={() =>
          navigation.navigate('ServiceCategory', {serviceList: item})
        }
        style={[
          styles.categoryContainer,
          // {backgroundColor: colorPalette[index % colorPalette.length]},
        ]}>
        <Image
          source={{
            uri: item.service_image,
          }}
          style={{
            width: '100%',
            height: 300,
            objectFit: 'cover',
            // borderRadius: 50,
          }}
        />
        {/* <Text numberOfLines={1} style={styles.categoryName}>
          {item.service_name}
        </Text> */}
      </Pressable>
    );
  }, []);

  const flteroutONlyService = serviceListData.filter(
    item => item.service_name !== 'Vendor & Seller' && item.isActive === true,
  );

  const displayedData =
    flteroutONlyService.length > 3
      ? [...flteroutONlyService.slice(0, 4), {type: 'see_more'}]
      : flteroutONlyService;

  return (
    <View style={{paddingHorizontal: 10}}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 5,
          marginTop: 10,
        }}>
        <Text style={[styles.sectionTitle, {flex: 0.6}]}>Explore Services</Text>
        <TouchableOpacity
          style={{
            flex: 0.6,
            alignItems: 'flex-end',
          }}
          onPress={() =>
            navigation.navigate('ServiceList', {
              serviceList: serviceListData,
            })
          }>
          <Text style={styles.seeMore}>See More</Text>
        </TouchableOpacity>
      </View>
      {isLoading ? (
        <FlatList
          data={[1, 2, 3]}
          keyExtractor={(item, index) => `loader-${index}`}
          renderItem={() => <ServiceLoader />}
          numColumns={2}
          columnWrapperStyle={styles.row}
        />
      ) : (
        <FlatList
          data={displayedData}
          keyExtractor={(item, index) =>
            item.type === 'see_more' ? 'see_more' : `${item._id}-${index}`
          }
          renderItem={renderServiceList}
          numColumns={2}
          columnWrapperStyle={styles.row}
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  row: {
    justifyContent: 'space-between',
    // marginBottom: 15,
  },
  categoryContainer: {
    width: '48%',
    // aspectRatio: 1.8,
    // borderRadius: 15,
    // alignItems: 'center',
    // justifyContent: 'center',
    // padding: 10,
  },
  categoryName: {
    fontSize: 13,
    fontFamily: 'Montserrat-Bold',
    textAlign: 'center',
    color: '#333',
    marginTop: 5,
  },
  seeMoreContainer: {
    width: '48%',
    // flex: 1,
    flexDirection: 'row',
    aspectRatio: 1.8,
    borderRadius: 15,
    backgroundColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seeMoreText: {
    fontSize: 13,
    fontFamily: 'Montserrat-Bold',
    textAlign: 'center',
    color: '#333',
    marginLeft: 5,
    // marginTop: 5,
  },
  sectionTitle: {
    fontSize: 16,
    color: 'black',
    fontFamily: 'Montserrat-Bold',
  },
  seeMore: {
    color: '#156651',
    fontSize: 12,
    fontFamily: 'Montserrat-Bold',
    textDecorationColor: '#156651',
    textDecorationStyle: 'solid',
    textDecorationLine: 'underline',
  },
});
