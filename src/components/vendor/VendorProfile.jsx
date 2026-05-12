import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  Pressable,
  TouchableOpacity,
  Button,
  TextInput,
  Animated,
  ActivityIndicator,
  Alert,
  StatusBar,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
// import Octicons from 'react-native-vector-icons/Octicons';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { Modal } from 'react-native-paper';
import { apiUrl } from '../../api-services/api-constants';
import axios from 'axios';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useUserContext } from '../../utilities/UserContext';
import StarRating from '../Ratings/StarRating';
import THEMECOLOR from '../../utilities/color';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useProductContext } from '../../utilities/AvailableProduct';
import { formatAmount } from '../../utilities/formatAmount';

const { width } = Dimensions.get('window');

export default function VendorProfile() {
  useBackHandler();
  const route = useRoute();
  const navigation = useNavigation();
  const vendor = route.params.vendorProfile;
  const [isWishlist, setIsWishlist] = useState(false);
  const { userDataFromContext } = useUserContext();
  // console.log('vendor profile component===', vendor);
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [loading, setLoading] = useState(false);
  const [loadProducts, setLoadProducts] = useState(true);
  const [isModalVisible, setModalVisible] = useState(false);
  const [product, setProduct] = useState([]);
  const [vendorProfile, setVendorProfile] = useState([]);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewDescription, setReviewDescription] = useState('');
  const [rating, setRating] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [isReviewAdded, setIsReviewAdded] = useState(false);
  const { availableProducts } = useProductContext(null);

  const asterisk = () => <Text style={{ color: '#f44336' }}>*</Text>;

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

  const toggleModal = () => {
    setModalVisible(true);
  };
  const closeModal = () => {
    console.log('Modal close triggered');
    setModalVisible(false);
  };

  const refreshReviews = async () => {
    try {
      const response = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_SERVICE_REVIEW}${vendor._id}`,
      );
      if (response.status === 200) {
        setReviews(response.data.reviews);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    refreshReviews();
  }, []);

  useEffect(() => {
    // Run only when both are available
    if (!availableProducts || !vendor?._id) return;

    const filtered = availableProducts.filter(
      item => item?.vendor_id === vendor._id,
    );

    setProduct(filtered);
    setLoadProducts(false);
  }, [availableProducts, vendor]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const vendorRes = await axios.get(
          `${apiUrl.BASEURL}${apiUrl.GET_VENDOR_PROFILE}${vendor._id}`,
        );
        if (vendorRes.status === 200) {
          setVendorProfile(vendorRes.data);
        }
      } catch (error) {
        console.log('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
  console.log('product', product);

  useEffect(() => {
    if (selectedCategory === 'All') {
      setFilteredProducts(product);
    } else {
      setFilteredProducts(
        product.filter(item => item.product_category === selectedCategory),
      );
    }
  }, [product, selectedCategory]);

  // console.log('vendorProfile', vendorProfile);

  const animateWishlist = () => {
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 300,
      useNativeDriver: false, // This must be false for certain properties
    }).start(() => {
      // Optional: You can perform additional actions after animation completes
    });
  };
  // console.log('product', product.length);

  const toggleWishlist = () => {
    setIsWishlist(!isWishlist);
    animateWishlist(); // Call animation function when wishlist state changes
  };

  const heartScale = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.2],
  });

  const writeReview = async () => {
    if (isReviewAdded) return setIsReviewAdded(true);
    if (!rating) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    try {
      const config = {
        url: `${apiUrl.WRITE_VENDORS_REVIEW}${vendor._id}`,
        method: 'put',
        baseURL: apiUrl.BASEURL,
        headers: { 'Content-Type': 'application/json' },
        data: {
          user_id: userDataFromContext?._id,
          user_name: userDataFromContext?.username,
          review_title: reviewTitle,
          review_description: reviewDescription,
          ratings: rating,
        },
      };
      const response = await axios(config);
      if (response.status === 200) {
        Alert.alert(
          'Thanks for sharing your rating with us and the community!',
        );
        setRating(0);
        setReviewTitle('');
        setReviewDescription('');
        refreshReviews();
        closeModal();
        // Reset form or navigate away
        // navigation.goBack();
      }
    } catch (error) {
      console.error(error);
      console.log('error', error);
      Alert.alert('Error', 'Error');
    } finally {
      setIsReviewAdded(true);
    }
  };
  console.log('reviews', reviews);

  const calculateAverageRating = reviews => {
    if (!reviews || reviews.length === 0) return 0;

    const totalRatings = reviews.reduce(
      (sum, review) => sum + review.ratings,
      0,
    );
    return (totalRatings / reviews.length).toFixed(1);
  };

  const calculateVendorRatings = reviews => {
    if (!reviews || reviews.length === 0) return 0;

    const totalRatings = reviews.reduce(
      (sum, review) => sum + review.ratings,
      0,
    );
    return (totalRatings / reviews.length).toFixed(1);
  };

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      console.log('Screen dimensions changed:', window);
    });
    return () => {
      subscription?.remove();
    };
  }, []);

  if (loadProducts) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={THEMECOLOR.mainColor} />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ height: '100%', backgroundColor: 'white' }}>
      <StatusBar translucent barStyle="dark-content" />

      <View style={styles.container}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}
        >
          <TouchableOpacity
            style={{ marginRight: 25 }}
            onPress={() => navigation.goBack()}
          >
            <AntDesign name="arrowleft" size={23} color="black" />
          </TouchableOpacity>
        </View>
        <ScrollView>
          <View
            style={{
              // backgroundColor: '#f0f0f5',
              borderBottomLeftRadius: 20,
              borderBottomRightRadius: 20,
              padding: 15,
              paddingTop: 25,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  flex: 0.5,
                  marginRight: 10,
                }}
              >
                <Text style={styles.profileText}>{vendor.shop_name} </Text>
                <View
                  style={{
                    justifyContent: 'space-between',
                  }}
                >
                  <Text style={styles.profileHelperText}>
                    {vendor.address[0]?.cityDownVillage}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 13,
                    fontFamily: 'Montserrat-SemiBold',
                    color: 'black',
                    marginTop: 5,
                    borderRadius: 5,
                    paddingVertical: 3,
                  }}
                >
                  <MaterialCommunityIcons
                    name={'star-box'}
                    size={20}
                    color={'#EBB65B'}
                  />{' '}
                  {calculateVendorRatings(vendorProfile.Reviews)}
                </Text>

                <TouchableOpacity onPress={toggleModal}>
                  <Text
                    style={{
                      fontSize: 13,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                      marginTop: 5,
                      textDecorationStyle: 'solid',
                      textDecorationLine: 'underline',
                    }}
                  >
                    Write Review
                  </Text>
                </TouchableOpacity>
              </View>

              <View
                style={{
                  flex: 0.5,
                  justifyContent: 'flex-end',
                  alignItems: 'flex-end',
                }}
              >
                <Image
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: 20,
                  }}
                  source={{
                    uri: vendor.shop_image_or_logo,
                  }}
                />
              </View>
            </View>
          </View>
          <View style={styles.profile}>
            <View style={{ marginLeft: 10 }}>
              <Text
                style={{
                  fontSize: 15,
                  color: 'black',
                  textAlign: 'center',
                  fontFamily: 'Montserrat-Bold',
                }}
              >
                <Ionicons name="flower-outline" size={10} color="black" /> ITEMS{' '}
                <Ionicons name="flower-outline" size={10} color="black" />
              </Text>
            </View>
            {product?.length === 0 ? (
              <Text
                style={{
                  fontSize: 14,
                  color: '#a9a9a9',
                  textAlign: 'center',
                  fontFamily: 'Montserrat-Medium',
                  marginTop: 20,
                }}
              >
                No items found
              </Text>
            ) : (
              <View style={{ marginTop: 15 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    marginVertical: 10,
                    marginLeft: 5,
                  }}
                >
                  <ScrollView
                    horizontal={true}
                    showsHorizontalScrollIndicator={true}
                  >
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
                              ? '#1D272F'
                              : 'white',
                          borderRadius: 7,
                          padding: 10,
                        }}
                      >
                        <Text
                          style={{
                            color:
                              selectedCategory === item.categoryName
                                ? 'white'
                                : '#2f2f2f',
                            fontSize: 13,
                            fontFamily: 'Montserrat-SemiBold',
                            textAlign: 'center',
                          }}
                        >
                          {item.categoryName}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                {filteredProducts.length > 0 ? (
                  <>
                    {filteredProducts?.map((ele, index) => {
                      const averageRating = calculateAverageRating(ele.Reviews);

                      return (
                        <Pressable
                          key={ele._id}
                          onPress={() =>
                            navigation.navigate('ProductDetails', {
                              item: ele,
                            })
                          }
                        >
                          <View
                            style={{
                              flexDirection: 'row',
                              margin: 10,
                              marginBottom: 3,
                            }}
                          >
                            <View style={{ padding: 5, flex: 0.6 }}>
                              <Text
                                numberOfLines={2}
                                style={{
                                  color: 'black',
                                  fontSize: 14,
                                  // fontWeight: '500',
                                  marginBottom: 1,
                                  fontFamily: 'Montserrat-SemiBold',
                                }}
                              >
                                {ele.product_name}
                              </Text>
                              <View style={styles.ratingContainer}>
                                <StarRating
                                  rating={parseFloat(averageRating)}
                                />
                                <Text style={styles.productRating}>
                                  {averageRating}
                                </Text>
                              </View>
                              <Text
                                style={{
                                  fontSize: 13,
                                  color: 'black',
                                  fontFamily: 'Montserrat-SemiBold',
                                  marginTop: 10,
                                }}
                              >
                                ₹{formatAmount(ele.product_price)}/day
                              </Text>
                              <Text
                                style={{
                                  fontSize: 13,
                                  color: '#e91e63',
                                  fontFamily: 'Montserrat-SemiBold',
                                  marginTop: 5,
                                }}
                              >
                                {ele.product_category}
                              </Text>
                            </View>
                            <View style={{ flex: 0.4 }}>
                              {ele.product_image &&
                              ele.product_image.length > 0 ? (
                                <Image
                                  style={{
                                    marginTop: 8,
                                    width: 100,
                                    height: 100,
                                    alignSelf: 'center',
                                    borderRadius: 15,
                                  }}
                                  source={{
                                    uri: ele.product_image[0],
                                  }}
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
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: '#ccc',
                                      fontFamily: 'Montserrat-SemiBold',
                                    }}
                                  >
                                    No Image
                                  </Text>
                                </View>
                              )}
                            </View>
                          </View>
                          {product.length - 1 === index ? null : (
                            <View
                              style={{
                                borderWidth: 0.3,
                                borderColor: 'black',
                                borderStyle: 'dotted',
                                margin: 10,
                              }}
                            ></View>
                          )}
                        </Pressable>
                      );
                    })}
                  </>
                ) : (
                  <Text
                    style={{
                      fontSize: 14,
                      color: '#a9a9a9',
                      textAlign: 'center',
                      fontFamily: 'Montserrat-Medium',
                      marginTop: 20,
                    }}
                  >
                    {`No Products available in ${selectedCategory}`}
                  </Text>
                )}
              </View>
            )}
          </View>

          {loading && (
            <View style={styles.overlay}>
              <ActivityIndicator size="large" color="#0000ff" />
            </View>
          )}
        </ScrollView>
      </View>
      <Modal
        visible={isModalVisible}
        style={{
          backgroundColor: 'white',
        }}
      >
        <ScrollView>
          <View
            style={{
              paddingHorizontal: 20,
            }}
          >
            <Image
              style={{
                width: 100,
                height: 100,
                borderRadius: 50,
                alignSelf: 'center',
              }}
              source={{
                uri: `${vendor.shop_image_or_logo}`,
              }}
            />
            <View style={{ marginVertical: 15 }}>
              <Text
                style={{
                  fontSize: 18,
                  color: 'black',
                  textAlign: 'center',
                  fontFamily: 'Montserrat-SemiBold',
                }}
              >
                {`How was your shopping with ${vendor.shop_name}?`}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  marginTop: 10,
                  color: 'black',
                  textAlign: 'center',
                  fontFamily: 'Montserrat-Medium',
                }}
              >
                Rate your experience
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  marginTop: 15,
                }}
              >
                {Array.from({ length: 5 }).map((_, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => setRating(index + 1)}
                  >
                    <AntDesign
                      name={rating > index ? 'star' : 'staro'}
                      size={25}
                      color={rating > index ? '#ea5362' : '#ea5362'}
                    />
                  </TouchableOpacity>
                ))}
              </View>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  marginTop: 10,
                  fontFamily: 'Montserrat-SemiBold',
                }}
              >
                Write your review
              </Text>
              <TextInput
                style={{
                  backgroundColor: 'transparent',
                  borderRadius: 6,
                  borderWidth: 1,
                  borderColor: '#b7b4b4',
                  color: 'black',
                  fontSize: 13,
                  padding: 10,
                  marginBottom: 10,
                  fontFamily: 'Montserrat-Medium',
                  marginVertical: 10,
                  textAlignVertical: 'top',
                }}
                placeholderTextColor="#a1a1a1"
                placeholder="What did you use this product for?"
                multiline
                numberOfLines={4}
                // maxLength={40}
                value={reviewDescription}
                onChangeText={revDesc => setReviewDescription(revDesc)}
              />
            </View>
            <Pressable
              style={{
                backgroundColor: THEMECOLOR.mainColor,
                paddingVertical: 15,
                borderRadius: 7,
                // elevation: 3,
                marginHorizontal: 50,
              }}
              disabled={isReviewAdded}
              onPress={isReviewAdded ? null : writeReview}
            >
              {isReviewAdded ? (
                <ActivityIndicator color="white" size={'small'} /> // Show loader
              ) : (
                <Text
                  style={{
                    color: 'white',
                    fontSize: 15,
                    fontFamily: 'Montserrat-SemiBold',
                    textAlign: 'center',
                  }}
                >
                  Submit
                </Text>
              )}
            </Pressable>
            <Pressable
              style={{
                backgroundColor: '#f0f0f0',
                paddingVertical: 15,
                borderRadius: 7,
                // elevation: 3,
                marginVertical: 10,
                marginHorizontal: 50,
              }}
              onPress={closeModal}
            >
              <Text
                style={{
                  color: 'black',
                  fontSize: 15,
                  fontFamily: 'Montserrat-SemiBold',
                  textAlign: 'center',
                }}
              >
                Cancel
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </Modal>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    // backgroundColor: '#c9c5d152',
    // paddingTop: 10,
    backgroundColor: 'white',
    height: '100%',
  },
  viewBox: {
    width: width,
    height: 200,
    marginTop: 10,
  },
  imageContainer: {
    borderRadius: 10,
    marginHorizontal: 10,
  },
  bannerImage: {
    width: width - 40,
    height: 200,
    borderRadius: 15,
    marginHorizontal: 10,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  productRating: {
    fontSize: 13,
    fontFamily: 'Montserrat-SemiBold',
    marginLeft: 5,
  },
  profile: {
    margin: 10,
    // marginTop: 20,
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 15,
  },
  profileText: {
    fontSize: 18,
    color: 'black',
    // textAlign: 'center',
    fontFamily: 'Montserrat-SemiBold',
  },
  profileHelperText: {
    fontSize: 13,
    color: 'black',
    // textAlign: 'center',
    fontFamily: 'Montserrat-Medium',
    marginTop: 3,
  },
  border: {
    borderWidth: 2,
    borderColor: '#f7f7f7',
  },
  productImage: {
    width: 100,
    height: 100,
    // borderRadius: 50,
    alignSelf: 'center',
  },
  productName: {
    // color: '#333',
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
    color: 'black',
    marginBottom: 5,
    // textAlign: 'center',
  },
  productPrice: {
    fontSize: 15,
    color: '#414242',
    fontFamily: 'Montserrat-SemiBold',
  },
  addsOnView: {
    margin: 5,
    borderWidth: 2,
    borderColor: '#ededf1',
    backgroundColor: 'white',
  },
  addsOnImage: {
    width: 100,
    height: 100,
    alignSelf: 'center',
  },
  addsOnText: {
    fontSize: 14,
    width: 200,
    fontFamily: 'Montserrat-Medium',
    color: 'black',
    marginBottom: 5,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
});
