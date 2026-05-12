import {
  ActivityIndicator,
  Alert,
  FlatList,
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
import React, { useEffect, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import THEMECOLOR from '../../utilities/color';
import { apiUrl } from '../../api-services/api-constants';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { clearServiceCart } from '../../state-management/serviceCartSlice';
import { useUserContext } from '../../utilities/UserContext';
import { ServiceLoaderList } from '../Loaders/ContentLoader';
import { Modal } from 'react-native-paper';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDateContext } from '../../utilities/DateSelection';
import { formatAmount } from '../../utilities/formatAmount';

export default function ServiceDetails() {
  useBackHandler();
  const route = useRoute();
  const navigation = useNavigation();
  const serviceData = route.params.serviceDetails || null;
  const { userDataFromContext } = useUserContext();
  const { dateSelection } = useDateContext();
  const [isModalVisible, setModalVisible] = useState(false);
  const [servicesList, setServicesList] = useState([]);
  const [rating, setRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewDescription, setReviewDescription] = useState('');
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isReviewAdded, setIsReviewAdded] = useState(false);

  const dispatch = useDispatch();
  const serviceCart = useSelector(state => state.serviceCart);

  console.log('dateSelection', dateSelection);
  // console.log('serviceData in service detailed page', serviceData);
  console.log('servicesList in service detailed page', servicesList);

  // console.log('matchDay', matchDay);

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
        `${apiUrl.BASEURL}${apiUrl.GET_SERVICE_REVIEW}${serviceData._id}`,
      );
      setReviews(response.data.reviews);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    refreshReviews();
  }, []);

  const fetchServiceList = async (
    vendorId,
    setServicesList,
    setIsLoading,
    controller,
  ) => {
    if (!vendorId) return;

    setIsLoading(prev => {
      if (prev) return prev; // Prevent multiple requests
      return true;
    });
    try {
      const response = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_SERVICES_BY_VENDOR_ID}${vendorId}`,
        { signal: controller.signal },
      );

      if (response.data?.service) {
        setServicesList(response.data.service);
      }
    } catch (error) {
      if (axios.isCancel(error)) {
        console.log('Request cancelled:', error.message);
      } else {
        console.error('Error fetching service list:', error);
      }
    } finally {
      setIsLoading(false);
    }
  };
  console.log('vendorId', serviceData?._id);

  useEffect(() => {
    const controller = new AbortController();
    fetchServiceList(
      serviceData?._id,
      setServicesList,
      setIsLoading,
      controller,
    );

    return () => controller.abort();
  }, [serviceData?._id]);

  // console.log('reviews for service details page', reviews);

  const parseDDMMYYYY = s => {
    try {
      if (!s || typeof s !== 'string') return null;
      const [dd, mm, yyyy] = s.split('-').map(Number);
      if (!dd || !mm || !yyyy) return null;
      return new Date(yyyy, mm - 1, dd); // local date, time 00:00
    } catch (e) {
      return null;
    }
  };

  // checks overlap between [aStart,aEnd] and [bStart,bEnd]
  const isOverlapping = (aStart, aEnd, bStart, bEnd) => {
    try {
      if (!aStart || !aEnd || !bStart || !bEnd) return false;
      return aStart <= bEnd && aEnd >= bStart;
    } catch (e) {
      return false;
    }
  };

  const filterVisibleServices = (serviceList, dateSelection) => {
    try {
      const selectedStart = parseDDMMYYYY(dateSelection?.startDate);
      const selectedEnd = parseDDMMYYYY(
        dateSelection?.endDate || dateSelection?.startDate,
      );

      // If user hasn't selected dates yet, show all
      if (!selectedStart || !selectedEnd) return serviceList;

      return (serviceList || []).filter(svc => {
        try {
          const blockStart = parseDDMMYYYY(svc?.block_start_date);
          const blockEnd = parseDDMMYYYY(svc?.block_end_date);

          // If service has no blocked dates => keep visible
          if (!blockStart || !blockEnd) return true;

          const overlap = isOverlapping(
            selectedStart,
            selectedEnd,
            blockStart,
            blockEnd,
          );

          // overlap => HIDE
          return !overlap;
        } catch (e) {
          // if any parsing issue, don't accidentally hide
          return true;
        }
      });
    } catch (e) {
      return serviceList || [];
    }
  };

  // usage:
  const visibleServices = filterVisibleServices(servicesList, dateSelection);

  console.log('visibleServices', visibleServices);

  const writeReview = async () => {
    if (isReviewAdded) return setIsReviewAdded(true);
    if (!rating) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    try {
      const config = {
        url: `${apiUrl.WRITE_VENDORS_REVIEW}${serviceData._id}`,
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
        // Reset form or navigate away
        refreshReviews();
        closeModal();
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
  const calculateVendorRatings = reviews => {
    if (!reviews || reviews.length === 0) return 0;

    const totalRatings = reviews.reduce(
      (sum, review) => sum + review.ratings,
      0,
    );
    return (totalRatings / reviews.length).toFixed(1);
  };

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.ratings, 0) /
        reviews.length
      : 0;
  // console.log('averageRating', averageRating);

  const handleRemoveRelevantProduct = () => {
    dispatch(clearServiceCart());
  };

  return (
    <SafeAreaView style={{ height: '100%', backgroundColor: 'white' }}>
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
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            // justifyContent: 'space-evenly',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}
        >
          <TouchableOpacity
            style={{ marginRight: 25 }}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={23} color="black" />
          </TouchableOpacity>

          {/* <Text
            style={{
              fontFamily: 'Montserrat-SemiBold',
              fontSize: 17,
              color: 'black',
            }}>
            Service Details
          </Text> */}
        </View>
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
              <Text style={styles.profileText}>{serviceData?.shop_name} </Text>
              <View
                style={{
                  justifyContent: 'space-between',
                }}
              >
                <Text style={styles.profileHelperText}>
                  {serviceData?.address[0]?.cityDownVillage}
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 14,
                  color: 'black',
                  fontFamily: 'Montserrat-SemiBold',
                  marginRight: 10,
                  marginTop: 8,
                }}
              >
                <MaterialCommunityIcons
                  name={'star-box'}
                  size={20}
                  color={'#EBB65B'}
                />{' '}
                {calculateVendorRatings(serviceData.Reviews)}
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
                  uri: `${serviceData.shop_image_or_logo}`,
                }}
              />
            </View>
          </View>
        </View>
        <Text
          style={{
            fontSize: 15,
            color: 'black',
            textAlign: 'center',
            fontFamily: 'Montserrat-Bold',
            marginVertical: 15,
          }}
        >
          <Ionicons name="flower-outline" size={10} color="black" /> SERVICES{' '}
          <Ionicons name="flower-outline" size={10} color="black" />
        </Text>
        {isLoading ? (
          <FlatList
            data={[1, 2]}
            keyExtractor={(item, index) => `${item._id}-${index}`}
            renderItem={() => <ServiceLoaderList />}
            style={{ marginLeft: 7 }}
          />
        ) : (
          <View>
            {visibleServices?.map((ele, index) => {
              const serviceInCart = serviceCart.find(
                item => item.id === ele._id,
              );
              return (
                <Pressable key={ele._id} style={{ marginBottom: 10 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      padding: 10,
                      backgroundColor: 'white',
                    }}
                  >
                    <View style={{ flex: 0.5 }}>
                      <Text
                        numberOfLines={2}
                        style={{
                          color: 'black',
                          fontSize: 14,
                          marginBottom: 1,
                          fontFamily: 'Montserrat-SemiBold',
                        }}
                      >
                        {ele.service_name}
                      </Text>
                      <Text
                        style={{
                          fontSize: 13,
                          color: 'black',
                          fontFamily: 'Montserrat-SemiBold',
                          marginTop: 5,
                        }}
                      >
                        ₹{formatAmount(ele.price)}/day
                      </Text>
                      <Text
                        style={{
                          fontSize: 13,
                          color: '#353535',
                          fontFamily: 'Montserrat-Medium',
                          marginTop: 5,
                        }}
                        numberOfLines={2}
                        ellipsizeMode={'tail'}
                      >
                        {ele.service_description}
                      </Text>
                    </View>
                    <View
                      style={{
                        flex: 0.5,
                        alignItems: 'flex-end',
                      }}
                    >
                      {ele.additional_images &&
                      ele.additional_images.length > 0 ? (
                        <Image
                          style={{
                            width: 80,
                            height: 80,
                            borderRadius: 15,
                            // marginTop: -10,
                          }}
                          source={{
                            uri: ele.additional_images[0],
                          }}
                        />
                      ) : (
                        <View
                          style={{
                            backgroundColor: 'gray',
                            width: 80,
                            height: 80,
                            borderRadius: 15,
                            borderColor: '#9b9b9b',
                            borderWidth: 1,
                          }}
                        >
                          <Text
                            style={{
                              color: 'black',
                              fontSize: 12,
                              textAlign: 'center',
                            }}
                          >
                            {' '}
                            No image available
                          </Text>
                        </View>
                      )}

                      <TouchableOpacity
                        onPress={() =>
                          navigation.navigate('singleservice', {
                            singleService: ele,
                            serviceData: serviceData,
                          })
                        }
                        style={{
                          flex: 0.6,
                          backgroundColor: THEMECOLOR.mainColor,
                          borderRadius: 5,
                          height: 30,
                          paddingTop: 5,
                          marginTop: 5,
                          width: 80,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            color: 'white',
                            fontFamily: 'Montserrat-Medium',
                            textAlign: 'center',
                          }}
                        >
                          View
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  {servicesList.length - 1 === index ? null : (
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
          </View>
        )}
      </ScrollView>
      {/* review modal */}
      <Modal visible={isModalVisible} style={{ backgroundColor: 'white' }}>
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
                uri: `${serviceData.shop_image_or_logo}`,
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
                {`How was your shopping with ${serviceData.shop_name}?`}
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
                  fontSize: 14,
                  fontFamily: 'Montserrat-SemiBold',
                  marginTop: 30,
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
                  // marginBottom: 10,
                  fontFamily: 'Montserrat-Medium',
                  marginVertical: 10,
                  textAlignVertical: 'top',
                }}
                placeholderTextColor="#a1a1a1"
                // placeholder="What did you use this product for?"
                multiline
                numberOfLines={4}
                // maxLength={40}
                value={reviewDescription}
                onChangeText={revDesc => setReviewDescription(revDesc)}
              />
            </View>
          </View>
          <View
            style={{
              marginBottom: 20,
            }}
          >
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
  modal: {
    width: '100%',
    position: 'absolute',
    bottom: 0,
    margin: 0,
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
  centeredView: {
    // flex: 1,
    paddingHorizontal: 15,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    elevation: 5,
    backgroundColor: '#f7f6fd',
    // paddingLeft: 12,
    // paddingRight: 12,
    // paddingTop: 15,
    shadowColor: '#000',
  },
  hoursContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },
  productsDetasilRow: {
    marginBottom: 3,
    marginTop: 5,
    // borderBottomColor: 'black',
    // borderBottomWidth: 1,
    flexDirection: 'row',
    flex: 1,
  },
  productDetailsHead: {
    color: '#2c2c2c',
    fontSize: 13,
    fontFamily: 'Montserrat-Medium',
    marginTop: 5,
    flex: 0.4,
    // letterSpacing: 1,
  },
  productsDetailsAns: {
    color: '#2c2c2c',
    fontSize: 12,
    fontFamily: 'Montserrat-SemiBold',
    marginTop: 5,
    flex: 0.4,
  },
});
