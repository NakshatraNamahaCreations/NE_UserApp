import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  FlatList,
  StatusBar,
} from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import axios from 'axios';
import { apiUrl } from '../../api-services/api-constants';
import Feather from 'react-native-vector-icons/Feather';
import StarRating from '../Ratings/StarRating';
import { AllProductLoader, ProductLoader } from '../Loaders/ContentLoader';
import THEMECOLOR from '../../utilities/color';
import useBackHandler from '../../utilities/useBackHandler';
import { formatAmount } from '../../utilities/formatAmount';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useProductContext } from '../../utilities/AvailableProduct';

// const {width} = useWindowDimensions();
const { width } = Dimensions.get('window');
const itemWidth = width / 3 - 10;

function AllProducts() {
  useBackHandler();
  const navigation = useNavigation();
  const { availableProducts } = useProductContext(null);
  const [allRentalProducts, setAllRentalProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [numColumns, setNumColumns] = useState(3);

  const categories = [
    {
      categoryName: 'All',
    },
    {
      categoryName: 'Sound',
    },
    {
      categoryName: 'Lighting',
    },
    {
      categoryName: 'Video',
    },
    {
      categoryName: 'Fabrication',
    },
    {
      categoryName: 'Genset',
    },
    {
      categoryName: 'Shamiana',
    },
  ];

  const updateColumns = () => {
    const { width } = Dimensions.get('window');
    setNumColumns(width > 600 ? 4 : 3); // Adjust logic as needed
  };

  const getAllProducts = async (pageNumber, reset = false) => {
    if (isLoadingMore) return;
    setIsLoadingMore(true);
    setIsLoading(true);
    try {
      const rentalProductRes = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_RENTAL_PRODUCTS}?page=${pageNumber}&limit=10`,
      );
      if (rentalProductRes.status === 200) {
        setAllRentalProducts(prev =>
          reset
            ? rentalProductRes.data.data
            : [...prev, ...rentalProductRes.data.data],
        );
      }
    } catch (error) {
      console.log('Error:', error);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    setPage(1);
    getAllProducts(1, true);
  }, [selectedCategory]);

  const loadMoreProducts = () => {
    if (!isLoadingMore) {
      setPage(prevPage => prevPage + 1);
    }
  };

  const calculateAverageRating = reviews => {
    if (!reviews || reviews.length === 0) return 0;

    const totalRatings = reviews.reduce(
      (sum, review) => sum + review.ratings,
      0,
    );
    return (totalRatings / reviews.length).toFixed(1);
  };

  useEffect(() => {
    if (selectedCategory === 'All') {
      setFilteredProducts(availableProducts);
    } else {
      setFilteredProducts(
        availableProducts.filter(
          product => product.product_category === selectedCategory,
        ),
      );
    }
  }, [availableProducts, selectedCategory]);

  const renderItem = useCallback(
    ({ item, index }) => {
      const averageRating = calculateAverageRating(item.Reviews);
      const isLastItem = index === filteredProducts.length - 1;
      return (
        <Pressable
          style={{
            width: width / numColumns - 5,
            margin: 2,
            // marginBottom: isLastItem ? '60%' : 2,
            borderRadius: 5,
            backgroundColor: 'white',
            padding: 5,
          }}
          onPress={() =>
            navigation.navigate('ProductDetails', {
              item: item,
            })
          }>
          <View>
            <Image
              style={{
                width: '100%',
                height: 100,
                borderRadius: 10,
                alignSelf: 'center',
              }}
              source={{
                uri: item.product_image[0],
              }}
            />
            <View style={{ paddingHorizontal: 5 }}>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  marginBottom: 3,
                  fontFamily: 'Montserrat-SemiBold',
                  width: '100%',
                }}
                numberOfLines={1}
                ellipsizeMode="tail">
                {item.product_name}
              </Text>
              <View style={styles.ratingContainer}>
                <StarRating rating={parseFloat(averageRating)} />
                <Text style={styles.productRating}>{averageRating}</Text>
              </View>
              <View style={{ flexDirection: 'row' }}>
                <Text
                  style={{
                    fontSize: 11,
                    color: 'red',
                    marginVertical: 5,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  {/* <MaterialIcons
                    name="currency-rupee"
                    size={13}
                    color="black"
                  /> */}
                  ₹{formatAmount(item.product_price)}
                  <Text
                    style={{
                      fontSize: 9,
                      color: 'red',
                      marginVertical: 3,
                      fontFamily: 'Montserrat-Bold',
                    }}>
                    /day
                  </Text>
                </Text>
                {/* <Text
                  style={{
                    fontSize: 14,
                    color: 'black',
                    marginVertical: 5,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  - {index + 1}
                </Text> */}
              </View>
              <Text
                style={{
                  fontSize: 12,
                  color: 'maroon',
                  // marginTop: 1,
                  fontFamily: 'Montserrat-Medium',
                  textDecorationLine: 'line-through',
                }}>
                ₹{formatAmount(item.mrp_rate)}
              </Text>
            </View>
          </View>
        </Pressable>
      );
    },
    [filteredProducts],
  );

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: 50,
        }}>
        <ActivityIndicator size="small" color="#D946EF" />
      </View>
    );
  }

  return (
    <SafeAreaView>
      <StatusBar translucent backgroundColor="white" barStyle="dark-content" />
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: 'white',
          elevation: 1,
          alignItems: 'center',
          paddingVertical: 14,
          paddingHorizontal: 10,
        }}>
        <TouchableOpacity
          style={{ flex: 0.1 }}
          onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back-sharp" size={25} color="black" />
        </TouchableOpacity>

        <Text
          style={{
            color: 'black',
            fontSize: 16,
            marginBottom: 3,
            fontFamily: 'Montserrat-SemiBold',
            flex: 0.8,
          }}>
          {' '}
          All Products
        </Text>
        <Feather
          name="search"
          size={19}
          color="black"
          style={{ flex: 0.1 }}
          onPress={() => navigation.navigate('Search')}
        />
      </View>
      <View style={{ flexDirection: 'row', marginTop: 20, marginLeft: 5 }}>
        <ScrollView horizontal={true} showsHorizontalScrollIndicator={true}>
          {categories.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => setSelectedCategory(item.categoryName)}
              style={{
                borderWidth: 1,
                marginHorizontal: 5,
                borderColor: '#d9d9d9',
                backgroundColor:
                  selectedCategory === item.categoryName
                    ? THEMECOLOR.mainColor
                    : 'white',
                borderRadius: 7,
                padding: 10,
              }}>
              <Text
                style={{
                  color:
                    selectedCategory === item.categoryName
                      ? 'white'
                      : '#2f2f2f',
                  fontSize: 13,
                  fontFamily: 'Montserrat-SemiBold',
                  textAlign: 'center',
                }}>
                {item.categoryName}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={{ marginTop: 10 }}>
        <FlatList
          key={`flatlist-${numColumns}`}
          data={filteredProducts}
          keyExtractor={(item, index) => `${item._id}-${index}`}
          renderItem={renderItem}
          onEndReached={loadMoreProducts}
          onEndReachedThreshold={0.5}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          removeClippedSubviews={true}
          windowSize={5}
          numColumns={numColumns}
          ListFooterComponent={
            <View style={{ height: '100%', marginBottom: '90%' }}>
              {isLoadingMore && (
                <ActivityIndicator size="small" color="#D946EF" />
              )}
              {/* {isLoadingMore && (
                <ActivityIndicator size="small" color="#D946EF" />
              )} 
               {isLoading && filteredProducts.length === 0 && (
                <View style={{marginBottom: '100%'}}>
                  <Text
                    style={{
                      fontSize: 20,
                      fontFamily: 'Montserrat-Bold',
                      marginTop: 20,
                      textAlign: 'center',
                      letterSpacing: 1,
                      color: '#dfdfdf',
                      marginBottom: '100%',
                    }}>
                    NITHYAEVENT
                  </Text>
                </View>
              )}  */}
            </View>
          }
        />
        {/* <View style={{marginBottom: 100}}></View> */}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productRating: {
    fontSize: 13,
    fontFamily: 'Montserrat-SemiBold',
    marginLeft: 5,
  },
});

export default React.memo(AllProducts);
