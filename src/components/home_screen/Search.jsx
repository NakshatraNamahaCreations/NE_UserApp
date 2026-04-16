import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  Pressable,
  Dimensions,
  StatusBar,
} from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { apiUrl } from '../../api-services/api-constants';
import StarRating from '../Ratings/StarRating';
import debounce from 'lodash.debounce';
import { categories } from '../../data/global-data';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useProductContext } from '../../utilities/AvailableProduct';
// import Voice from '@react-native-voice/voice';

// import Voice from '@react-native-voice/voice';
// import Tts from 'react-native-tts';

const { width } = Dimensions.get('window');
const itemWidth = width / 3 - 10;

export default function Search() {
  useBackHandler();
  const navigation = useNavigation();
  const [searchProduct, setSearchProduct] = useState('');
  const [productList, setProductList] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const { availableProducts } = useProductContext(null);
  // useEffect(() => {
  //   fetchData();
  // }, []);

  // const fetchData = async () => {
  //   setLoading(true);
  //   try {
  //     const res = await axios.get(
  //       `${apiUrl.BASEURL}${apiUrl.GET_RENTAL_PRODUCTS}`,
  //     );
  //     if (res.status === 200) {
  //       setProductList(res.data.data);
  //     }
  //   } catch (error) {
  //     console.log('Error:', error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const calculateAverageRating = reviews => {
    if (!reviews || reviews.length === 0) return 0;

    const totalRatings = reviews.reduce(
      (sum, review) => sum + review.ratings,
      0,
    );
    return (totalRatings / reviews.length).toFixed(1);
  };

  const handleSearch = useCallback(
    debounce(val => {
      setSearching(true); // start loader
      if (val.trim() === '') {
        setFilteredProducts([]);
        setSearching(false); // stop loader
        return;
      }
      const filtered = availableProducts?.filter(
        item =>
          item.product_name.toLowerCase().includes(val.toLowerCase()) ||
          item.product_category.toLowerCase().includes(val.toLowerCase()),
      );
      setFilteredProducts(filtered);
      setSearching(false); // stop loader
    }, 500), // increased debounce for smoother UX
    [availableProducts],
  );

  const onChangeSearch = val => {
    setSearchProduct(val);
    setSearching(true); // start searching loader
    handleSearch(val);
  };

  console.log('filteredProducts', filteredProducts.length);

  return (
    <SafeAreaView style={{ padding: 5, height: '100%', flex: 1 }}>
      <StatusBar translucent barStyle="dark-content" />
      <View
        style={{
          borderWidth: 1,
          borderColor: '#d5d5d5',
          backgroundColor: 'white',
          marginVertical: 20,
          margin: 5,
          borderRadius: 10,
        }}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            position: 'absolute',
            top: 12,
            left: 10,
            zIndex: 1,
          }}>
          <Feather name="chevron-left" size={25} color="black" />
        </TouchableOpacity>
        <TextInput
          placeholderTextColor="#757575"
          placeholder="Search for products..."
          value={searchProduct}
          onChangeText={onChangeSearch}
          style={{
            color: 'black',
            fontSize: 15,
            height: 50,
            borderRadius: 10,
            paddingLeft: 45,
            fontFamily: 'Montserrat-Medium',
          }}
        />
        {/* <TouchableOpacity
          style={{
            position: 'absolute',
            top: 12,
            right: 15,
            zIndex: 1,
          }}>
          <Feather name="mic" size={23} color="black" />
        </TouchableOpacity> */}
      </View>
      {loading ? (
        <ActivityIndicator
          size="small"
          color="#007BFF"
          style={{ marginTop: 20 }}
        />
      ) : searchProduct === '' ? (
        // Show Categories when not searching
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            marginTop: 10,
          }}>
          {categories.map((category, index) => (
            <Pressable
              key={index}
              style={{ width: '33.33%', alignItems: 'center', marginBottom: 10 }}
              onPress={() => {
                navigation.navigate('ProductFiltered', { category });
              }}>
              <Image
                source={category.categoryImage}
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 10,
                  resizeMode: 'cover',
                }}
              />
              <Text
                style={{
                  color: 'black',
                  fontFamily: 'Montserrat-SemiBold',
                  fontSize: 12,
                  marginTop: 5,
                  textAlign: 'center',
                }}>
                {category.categoryName}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : searching ? (
        <ActivityIndicator
          size="small"
          color="#007BFF"
          style={{ marginTop: 20 }}
        />
      ) : filteredProducts.length === 0 ? (
        // No products found
        <View style={{ padding: 20, alignItems: 'center' }}>
          <Text
            style={{
              textAlign: 'center',
              color: 'gray',
              fontSize: 15,
              fontFamily: 'Montserrat-Medium',
            }}>
            Oops! No products found.
          </Text>
        </View>
      ) : (
        // Show filtered products
        <ScrollView>
          {filteredProducts.map((item, index) => {
            const averageRating = item.Reviews
              ? calculateAverageRating(item.Reviews)
              : 0;
            return (
              <TouchableOpacity
                key={index}
                onPress={() => navigation.navigate('ProductDetails', { item })}
                style={{
                  margin: 5,
                  borderWidth: 1,
                  borderColor: '#d5d5d5',
                  backgroundColor: 'white',
                  padding: 10,
                  borderRadius: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                <View style={{ flex: 0.4 }}>
                  {item.product_image && item.product_image.length > 0 ? (
                    <Image
                      style={{
                        width: 100,
                        height: 100,
                        resizeMode: 'cover',
                        borderRadius: 10,
                      }}
                      source={{ uri: item.product_image[0] }}
                    />
                  ) : (
                    <View
                      style={{
                        width: 100,
                        height: 100,
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: '#f3f3f3',
                        borderRadius: 10,
                      }}>
                      <Text
                        style={{
                          color: '#ccc',
                          fontFamily: 'Montserrat-SemiBold',
                        }}>
                        No Image
                      </Text>
                    </View>
                  )}
                </View>
                <View style={{ flex: 0.8, paddingLeft: 10 }}>
                  <Text
                    style={{
                      fontSize: 13,
                      fontFamily: 'Montserrat-SemiBold',
                      color: 'black',
                      marginBottom: 5,
                    }}
                    numberOfLines={2}>
                    {item.product_name}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <StarRating rating={parseFloat(averageRating)} />
                    <Text
                      style={{
                        fontSize: 13,
                        color: '#363636',
                        marginLeft: 5,
                        fontFamily: 'Montserrat-SemiBold',
                      }}>
                      {averageRating}
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginTop: 5,
                    }}>
                    <Text
                      style={{
                        fontSize: 13,
                        color: '#414242',
                        fontFamily: 'Montserrat-Medium',
                      }}>
                      ₹{item.product_price}/Day
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        color: 'red',
                        fontFamily: 'Montserrat-Medium',
                        textDecorationLine: 'line-through',
                        marginLeft: 10,
                        marginTop: 3,
                      }}>
                      ₹{item.mrp_rate}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
