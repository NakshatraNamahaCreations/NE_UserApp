import { useNavigation, useRoute } from '@react-navigation/native';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Button,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  StatusBar,
  FlatList,
  Dimensions,
} from 'react-native';

const { width: deviceWidth } = Dimensions.get('window');
const CAROUSEL_WIDTH = deviceWidth - 20;
const AUTO_SCROLL_INTERVAL = 3000;
import THEMECOLOR from '../../utilities/color';
import { formatAmount } from '../../utilities/formatAmount';
import axios from 'axios';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useUserContext } from '../../utilities/UserContext';
import { useDateContext } from '../../utilities/DateSelection';
import { apiUrl } from '../../api-services/api-constants';
import {
  addToServiceCart,
  decrementServiceQuantity,
  incrementServiceQuantity,
  removeAddonFromCart,
  removeFromServiceCart,
  updateServiceAddons,
} from '../../state-management/serviceCartSlice';
import { useDispatch, useSelector } from 'react-redux';
import AntDesign from 'react-native-vector-icons/AntDesign';
import DefaultHeader from '../../utilities/DefaultHeader';
import { Checkbox } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

function SingleService() {
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const serviceCart = useSelector(state => state.serviceCart);
  const { singleService, serviceData } = route.params;
  const { userDataFromContext } = useUserContext();
  const [addOnsList, setAddOnsList] = useState([]);
  const currentService = serviceCart.find(
    item => item._id === singleService._id,
  );
  const [selectedAddons, setSelectedAddons] = useState(
    currentService?.addons || [],
  );

  // const selectedAddons = currentService?.addons || [];
  const carouselImages = singleService?.additional_images || [];
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const carouselRef = useRef(null);
  const autoScrollRef = useRef(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [adult, setAdult] = useState('');
  const [child, setChild] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  console.log('serviceData', serviceData);
  console.log('singleService', singleService);
  //   console.log('userDataFromContext', userDataFromContext);
  const { dateSelection } = useDateContext();
  const cartItem = serviceCart.find(item => item.id === singleService._id);

  console.log('addOnsList', addOnsList);

  const fetchAddOnsList = async () => {
    try {
      const category = encodeURIComponent(singleService.service_subcategory);
      const addonsRes = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_ADDONS_BY_VENDOR_ID}?vendor_id=${serviceData._id}&category=${category}`,
      );
      console.log(
        'API Res',
        `${apiUrl.BASEURL}${apiUrl.GET_ADDONS_BY_VENDOR_ID}?vendor_id=${serviceData._id}&category=${category}`,
      );
      if (addonsRes.status === 200) {
        const addOnsData = addonsRes.data.addOns;
        setAddOnsList(addOnsData);
      }
    } catch (error) {
      console.log('error', error);
    }
  };

  useEffect(() => {
    fetchAddOnsList();
  }, []);

  useEffect(() => {
    if (carouselImages.length < 2) return undefined;
    autoScrollRef.current = setInterval(() => {
      setActiveImageIndex(prev => {
        const next = (prev + 1) % carouselImages.length;
        carouselRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, AUTO_SCROLL_INTERVAL);
    return () => {
      if (autoScrollRef.current) clearInterval(autoScrollRef.current);
    };
  }, [carouselImages.length]);

  const handleCarouselScrollEnd = e => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / CAROUSEL_WIDTH);
    if (idx !== activeImageIndex) setActiveImageIndex(idx);
  };

  const handleThumbnailPress = index => {
    setActiveImageIndex(index);
    carouselRef.current?.scrollToIndex({ index, animated: true });
  };

  // console.log('addOnsList', addOnsList);

  const clearFiedls = () => {
    setAdult('');
    setChild('');
  };
  // console.log('serviceCart in single service page', serviceCart);

  useEffect(() => {
    if (cartItem && cartItem.addons) {
      setSelectedAddons(cartItem.addons);
    } else {
      setSelectedAddons([]);
    }
  }, [cartItem, singleService._id]);

  const handleCheckboxChange = useCallback(
    addon => {
      setSelectedAddons(prevSelected => {
        const isAlreadySelected = prevSelected.some(
          item => item._id === addon._id,
        );

        if (isAlreadySelected) {
          dispatch(
            removeAddonFromCart({
              id: singleService._id,
              addonId: addon._id,
            }),
          );
          return prevSelected.filter(item => item._id !== addon._id);
        } else {
          const updatedAddons = [...prevSelected, addon];

          dispatch(
            updateServiceAddons({
              id: singleService._id,
              addons: updatedAddons,
            }),
          );

          return updatedAddons;
        }
      });
    },
    [dispatch, singleService],
  );

  const handleAddToCart = () => {
    if (selectedAddons.length > 0) {
      // console.log('Selected Add-ons in the function scope:', selectedAddons);
    } else {
      console.log('No add-ons selected');
    }
    dispatch(
      addToServiceCart({
        id: singleService._id,
        productName: singleService.service_name,
        productPrice: singleService.price,
        mrpPrice: singleService.price,
        store: singleService.shop_name,
        imageUrl: singleService.additional_images[0],
        productCategory: singleService.service_category,
        sellerName: serviceData.vendor_name,
        sellerId: serviceData._id,
        eventStartDate: dateSelection.startDate,
        eventEndDate: dateSelection.endDate,
        commissionTax: serviceData.commission_tax || 18,
        commissionPercentage: serviceData.commission_percentage || 22,
        addons: selectedAddons,
      }),
    );
    //  Alert.alert('Added to cart');
  };

  // useEffect(() => {
  //   const currentService = serviceCart.find(
  //     item => item._id === singleService._id,
  //   );
  //   if (currentService) {
  //     setSelectedAddons(currentService.addons || []);
  //   } else {
  //     setSelectedAddons([]);
  //   }
  // }, [serviceCart, singleService._id]);

  const handleRemoveService = serviceId => {
    dispatch(removeFromServiceCart({ id: serviceId }));
    setSelectedAddons([]);
  };

  const addEnquiry = async () => {
    setIsLoading(true);
    if (!adult || !child) {
      Alert.alert('Please fill all fields');
      return;
    }

    const bookingDate =
      dateSelection?.startDate && dateSelection?.endDate
        ? `${dateSelection.startDate} to ${dateSelection.endDate}`
        : 'Not Selected';

    try {
      const data = {
        service_id: serviceData?._id,
        service_name: serviceData?.shop_name,
        room_name: singleService?.service_name,
        room_id: singleService?._id,
        vendor_id: singleService?.vendor_id,
        user_name: userDataFromContext?.username,
        user_id: userDataFromContext?._id,
        booking_date: bookingDate,
        adult_qty: adult,
        children_qty: child,
      };

      // console.log('Sending Data:', data); // Debugging purpose

      const response = await axios.post(
        `${apiUrl.BASEURL}${apiUrl.CREATE_ENQUIRY}`,
        data,
        {
          headers: { 'Content-Type': 'application/json' },
        },
      );

      if (response.status === 200) {
        console.log('Enquiry submitted successfully!');
        clearFiedls();
        handleAddToCart();
        setModalVisible(false);
      }
    } catch (error) {
      console.error('Error:', error.response?.data || error.message);
    }
    setIsLoading(false);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar translucent barStyle="dark-content" />
      <View style={styles.container}>
        <ScrollView>
          <DefaultHeader />
          <View
            style={{
              marginBottom: 10,
              padding: 10,
            }}
          >
            {/* Auto-scrolling Main Image Carousel (also supports manual swipe) */}
            <FlatList
              ref={carouselRef}
              data={carouselImages}
              keyExtractor={(_, index) => `carousel-${index}`}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleCarouselScrollEnd}
              getItemLayout={(_, index) => ({
                length: CAROUSEL_WIDTH,
                offset: CAROUSEL_WIDTH * index,
                index,
              })}
              renderItem={({ item }) => (
                <Image
                  style={[styles.mainImage, { width: CAROUSEL_WIDTH }]}
                  source={{ uri: item }}
                />
              )}
            />

            {/* Pagination dots */}
            {carouselImages.length > 1 && (
              <View style={styles.dotsRow}>
                {carouselImages.map((_, index) => (
                  <View
                    key={`dot-${index}`}
                    style={[
                      styles.dot,
                      index === activeImageIndex && styles.dotActive,
                    ]}
                  />
                ))}
              </View>
            )}

            {/* Thumbnail Image Carousel */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.thumbnailContainer}
            >
              {carouselImages.map((img, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleThumbnailPress(index)}
                >
                  <Image
                    style={[
                      styles.thumbnailImage,
                      activeImageIndex === index && styles.selectedThumbnail,
                    ]}
                    source={{ uri: img }}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Service Details */}
            <View>
              <Text style={styles.serviceName}>
                {singleService?.service_name}
              </Text>

              <View style={styles.priceRow}>
                <View>
                  <Text style={styles.priceText}>
                    ₹{formatAmount(singleService?.price)}
                  </Text>
                </View>

                <View
                  style={
                    {
                      // backgroundColor: '#E44A4A',
                      // marginLeft: 5,
                      // alignItems: 'center',
                      // justifyContent: 'center',
                      // paddingHorizontal: 10,
                      // borderTopLeftRadius: 15,
                      // borderBottomRightRadius: 15,
                    }
                  }
                >
                  <Text style={styles.perDay}>/day</Text>
                </View>
              </View>

              <Text style={styles.description}>
                {singleService?.service_description}
              </Text>
              {cartItem !== undefined && (
                <>
                  {addOnsList.length > 0 && (
                    <View style={styles.amenitiesContainer}>
                      <View
                        style={{
                          borderColor: '#d9d9d9',
                          borderWidth: 0.5,
                          marginBottom: 5,
                        }}
                      />
                      <Text style={styles.amenitiesTitle}>
                        Recommended add-ons
                      </Text>
                      {addOnsList?.map((addOn, index) => (
                        <View
                          key={index + 1}
                          style={{
                            flexDirection: 'row',
                            flex: 1,
                            marginVertical: 3,
                            alignItems: 'center',
                          }}
                        >
                          <View style={{ flex: 0.6 }}>
                            <Text
                              style={{
                                fontSize: 13,
                                color: 'black',
                                fontFamily: 'Montserrat-Medium',
                              }}
                            >
                              {addOn.service_name}
                            </Text>
                          </View>
                          <View style={{ flex: 0.3 }}>
                            <Text
                              style={{
                                fontSize: 13,
                                color: 'black',
                                fontFamily: 'Montserrat-Medium',
                              }}
                            >
                              <MaterialIcons
                                name="currency-rupee"
                                color="black"
                                size={10}
                              />{' '}
                              {addOn.price} / Day
                            </Text>
                          </View>
                          <View style={{ flex: 0.1 }}>
                            <Checkbox
                              // status={
                              //   selectedAddonsMap[singleService._id]?.some(
                              //     item => item._id === addOn._id,
                              //   )
                              //     ? 'checked'
                              //     : 'unchecked'
                              // }

                              status={
                                selectedAddons.some(
                                  item => item._id === addOn._id,
                                )
                                  ? 'checked'
                                  : 'unchecked'
                              }
                              onPress={() => handleCheckboxChange(addOn)}
                            />
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </>
              )}
              {/* Amenities Section */}
              {/* <View style={styles.amenitiesContainer}>
                <Text style={styles.amenitiesTitle}>Amenities</Text>
                {singleService?.additional_services?.map((amenity, index) => (
                  <View
                    key={index + 1}
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                    }}>
                    <Text key={index} style={styles.amenityItem}>
                      ✅ {amenity?.name}
                    </Text>
                    <Text key={index} style={styles.amenityItem}>
                      {amenity?.value}
                    </Text>
                  </View>
                ))}
              </View> */}
            </View>
          </View>
        </ScrollView>

        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Enquiry Form</Text>
              <View>
                <Text style={styles.modalText}>Booking Date</Text>
                <TextInput
                  style={styles.input}
                  value={`${dateSelection?.startDate} to ${dateSelection?.endDate}`}
                />
              </View>

              <View>
                <Text style={styles.modalText}>Number Of Adult</Text>
                <TextInput
                  placeholder="0"
                  style={styles.input}
                  value={adult}
                  keyboardType="numeric"
                  onChangeText={text => setAdult(text.replace(/[^0-9]/g, ''))}
                />
              </View>

              <View>
                <Text style={styles.modalText}>Number Of Childrens</Text>
                <TextInput
                  placeholder="0"
                  style={styles.input}
                  keyboardType="numeric"
                  value={child}
                  onChangeText={text => setChild(text.replace(/[^0-9]/g, ''))}
                />
              </View>

              {/* Close Button */}
              <TouchableOpacity
                style={styles.closeButton}
                onPress={isLoading ? null : addEnquiry}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.closeButtonText}>Submit</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
      {/* Bottom Booking Button */}
      <View style={styles.bottomContainer}>
        {cartItem !== undefined && (
          <Text style={styles.priceBottom}>
            ₹{formatAmount(cartItem?.totalPrice)}
            <Text style={{ color: THEMECOLOR.mainColor }}>/day</Text>{' '}
          </Text>
        )}
        {cartItem ? (
          <TouchableOpacity
            style={styles.bookButton}
            onPress={() =>
              navigation.navigate('BottomTab', { screen: 'My Cart' })
            }
          >
            <Text style={styles.bookButtonText}>View Cart</Text>
          </TouchableOpacity>
        ) : (
          // <View
          //   style={{
          //     flexDirection: 'row',
          //     alignItems: 'center',
          //     flex: 0.6,
          //     marginTop: 2,
          //   }}>
          //   <TouchableOpacity
          //     onPress={() => {
          //       if (cartItem.quantity > 1) {
          //         dispatch(decrementServiceQuantity({id: singleService._id}));
          //       } else {
          //         handleRemoveService(singleService._id);
          //         // dispatch(removeFromServiceCart({id: singleService._id}));
          //       }
          //     }}>
          //     <AntDesign
          //       name="minus"
          //       size={13}
          //       color="white"
          //       style={{
          //         backgroundColor: THEMECOLOR.mainColor,
          //         padding: 5,
          //         borderRadius: 50,
          //       }}
          //     />
          //   </TouchableOpacity>

          //   <Text
          //     style={{
          //       fontSize: 12,
          //       color: 'black',
          //       marginHorizontal: 10,
          //       fontFamily: 'Montserrat-SemiBold',
          //       textAlign: 'center',
          //     }}>
          //     {cartItem.quantity}
          //   </Text>

          //   <TouchableOpacity
          //     onPress={() =>
          //       dispatch(incrementServiceQuantity({id: singleService._id}))
          //     }>
          //     <AntDesign
          //       name="plus"
          //       size={13}
          //       color="white"
          //       style={{
          //         backgroundColor: THEMECOLOR.mainColor,
          //         padding: 5,
          //         borderRadius: 50,
          //       }}
          //     />
          //   </TouchableOpacity>
          // </View>
          <TouchableOpacity
            style={styles.bookButton}
            onPress={
              singleService?.service_category === 'Hotels'
                ? () => setModalVisible(true)
                : handleAddToCart
            }
          >
            <Text style={styles.bookButtonText}>Add to Cart</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: 'white',
  },
  mainImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
  },
  thumbnailContainer: {
    flexDirection: 'row',
    marginTop: 10,
    // paddingHorizontal: 10,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#d9d9d9',
    marginHorizontal: 3,
  },
  dotActive: {
    width: 14,
    backgroundColor: THEMECOLOR.mainColor,
  },
  thumbnailImage: {
    width: 50,
    height: 50,
    borderRadius: 10,
    marginHorizontal: 5,
  },
  selectedThumbnail: {
    borderColor: THEMECOLOR.mainColor,
    borderWidth: 2,
  },
  serviceName: {
    fontSize: 15,
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
    marginTop: 20,
  },
  priceRow: {
    flexDirection: 'row',
    marginVertical: 8,
  },
  priceText: {
    fontSize: 18,
    color: 'black',
    fontFamily: 'Montserrat-Bold',
  },
  perDay: {
    fontSize: 18,
    color: 'red',
    fontFamily: 'Montserrat-Medium',
  },
  description: {
    fontSize: 13,
    color: 'black',
    marginTop: 10,
    fontFamily: 'Montserrat-Medium',
  },
  amenitiesContainer: {
    marginTop: 15,
  },
  amenitiesTitle: {
    fontSize: 16,
    color: 'black',
    fontFamily: 'Montserrat-Bold',
  },
  amenityItem: {
    fontSize: 14,
    color: 'black',
    marginTop: 10,
    fontFamily: 'Montserrat-Regular',
  },
  bottomContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    // borderTopWidth: 1,
    // borderColor: '#ddd',
    alignItems: 'center',
    backgroundColor: 'white',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  priceBottom: {
    fontSize: 15,
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
  },
  bookButton: {
    backgroundColor: THEMECOLOR.mainColor,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  bookButtonText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Montserrat-SemiBold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '100%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    height: '100%',
  },
  modalTitle: {
    fontSize: 15,
    fontFamily: 'Montserrat-SemiBold',
    color: 'black',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 13,
    fontFamily: 'Montserrat-Medium',
    color: 'black',
    marginBottom: 10,
  },
  closeButton: {
    backgroundColor: THEMECOLOR.mainColor,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 25,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Montserrat-SemiBold',
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: 'lightgrey',
    borderRadius: 5,
    backgroundColor: 'white',
    color: 'black',
    marginBottom: 10,
    fontFamily: 'Montserrat-Meium',
    paddingLeft: 15,
  },
});

export default SingleService;
