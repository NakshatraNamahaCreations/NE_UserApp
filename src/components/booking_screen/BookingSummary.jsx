import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Linking,
  Alert,
  ActivityIndicator,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { Checkbox } from 'react-native-paper';
import React, { useCallback, useEffect, useState } from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { apiUrl } from '../../api-services/api-constants';
import moment from 'moment';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { Modal } from 'react-native-paper';
import axios from 'axios';
import { useUserContext } from '../../utilities/UserContext';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatAmount } from '../../utilities/formatAmount';

export default function BookingSummary() {
  useBackHandler();
  const deviceWidth = Dimensions.get('window').width;
  const { userDataFromContext } = useUserContext();
  const route = useRoute();
  const orderValue = route.params.orderHistory || null;
  const navigation = useNavigation();
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [openReschedule, setOpenReschedule] = useState(false);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState([]);

  console.log('booking data>>>>>>>>>>', orderData);
  // console.log('userDataFromContext>>>>>>>>>>', userDataFromContext);

  const getOnlyThisBooking = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_ORDER_BY_ORDER_ID}${orderValue?._id}`,
      );
      if (res.status === 200) {
        setOrderData(res.data.orderId);
      }
    } catch (error) {
      console.log('error', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOnlyThisBooking();
  }, [orderValue?._id]);

  useFocusEffect(
    useCallback(() => {
      if (route.params?.refresh) {
        getOnlyThisBooking();
        navigation.setParams({ refresh: true });
      }
    }, [route.params?.refresh]),
  );

  console.log('event status>>>', orderData.order_status);

  const showPopup = () => {
    setIsOpenModal(true);
  };

  const showReschedulePop = () => {
    setOpenReschedule(true);
  };

  const cancelOrder = () => {
    if (!checked) {
      Alert.alert(
        'Cancellation Policy',
        'Please confirm that you have read and understood the cancellation policy by checking the box before proceeding.',
        [{ text: 'OK' }],
      );
    } else {
      setIsOpenModal(false);
      setChecked(false);
      navigation.navigate('ReasonForCancel', {
        bookingInfo: orderData,
        refreshStatus: getOnlyThisBooking,
      });
    }
  };

  const rescheduleEvent = () => {
    if (checked === false) {
      Alert.alert(
        'Cancellation Policy',
        'Please confirm that you have read and understood the cancellation policy by checking the box before proceeding.',
        [{ text: 'OK' }],
      );
    } else {
      setOpenReschedule(false);
      navigation.navigate('Reschedule', { bookingInfo: orderData });
    }
  };

  const handlingEventStatus = () => {
    const eventStart = moment(
      `${orderData.event_start_date} ${orderData.event_start_time}`,
      'DD-MM-YYYY hh:mm A',
    );
    const eventEnd = moment(
      `${orderData.event_end_date} ${orderData.event_end_time}`,
      'DD-MM-YYYY hh:mm A',
    );
    const nowMoment = moment();

    // Calculate before times
    const date48HoursBefore = eventStart.clone().subtract(48, 'hours');
    const date24HoursBefore = eventStart.clone().subtract(24, 'hours');

    // Order Cancelled
    if (orderData.order_status === 'Order Cancelled') {
      return (
        <Text
          style={{
            color: '#ad2b2b',
            fontSize: 14,
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}
        >
          Event Cancelled
        </Text>
      );
    }

    // Order Rescheduled
    if (orderData.order_status === 'Order Rescheduled') {
      return (
        <Text
          style={{
            color: '#ad2b2b',
            fontSize: 14,
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}
        >
          Event Rescheduled
        </Text>
      );
    }

    // Event Completed
    if (nowMoment.isSameOrAfter(eventEnd)) {
      return (
        <Text
          style={{
            fontSize: 14,
            color: '#0a580d',
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}
        >
          <FontAwesome name="flag" size={20} color="#0a580d" /> Event Completed
        </Text>
      );
    }

    // Event Ongoing
    if (nowMoment.isAfter(eventStart) && nowMoment.isBefore(eventEnd)) {
      return (
        <Text
          style={{
            fontSize: 14,
            color: '#b58800',
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}
        >
          <FontAwesome name="flag" size={20} color="#b58800" /> Event Ongoing
        </Text>
      );
    }

    // Event Started
    if (nowMoment.isSame(eventStart, 'minute')) {
      // or 'second' for more precision
      return (
        <Text
          style={{
            fontSize: 14,
            color: '#b58800',
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}
        >
          <FontAwesome name="flag" size={20} color="#b58800" /> Event Started
        </Text>
      );
    }

    // Allow Cancel if more than 48 hrs before start
    if (
      orderData.order_status === 'Order Placed' &&
      nowMoment.isSameOrBefore(date48HoursBefore)
    ) {
      return (
        <TouchableOpacity onPress={showPopup}>
          <Text
            style={{
              color: '#ad2b2b',
              fontSize: 14,
              fontFamily: 'Montserrat-Medium',
              textAlign: 'center',
            }}
          >
            <MaterialCommunityIcons name="close" size={20} color="#ad2b2b" />{' '}
            Cancel Event
          </Text>
        </TouchableOpacity>
      );
    }

    // Allow Reschedule if more than 24 hrs before start
    if (
      orderData.order_status === 'Order Placed' &&
      nowMoment.isSameOrBefore(date24HoursBefore)
    ) {
      return (
        <TouchableOpacity onPress={showPopup}>
          <Text
            style={{
              color: '#ad2b2b',
              fontSize: 14,
              fontFamily: 'Montserrat-Medium',
              textAlign: 'center',
            }}
          >
            <AntDesign name="retweet" size={20} color="#ad2b2b" /> Reschedule
            Event
          </Text>
        </TouchableOpacity>
      );
    }

    // Default: Allow Order placed if future event
    if (nowMoment.isBefore(eventStart)) {
      return (
        <Text
          style={{
            color: '#ad2b2b',
            fontSize: 14,
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}
        >
          Order Placed
        </Text>
      );
    }

    return null;
  };

  const makeWhatsAppChat = () => {
    const url = `https://wa.me/919980137001`;
    Linking.openURL(url);
  };

  const makeCall = async sellerId => {
    console.log('sellerId', sellerId);

    try {
      const config = {
        url: `${apiUrl.BASEURL}${apiUrl.INITIATE_CALL}`,
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
        },
        data: {
          seller_id: sellerId,
        },
      };
      const response = await axios(config);
      console.log(response);
    } catch (error) {
      console.error('Error on whiile initiating the call:', error);
    }
  };

  // useEffect(() => {
  //   const subscription = Dimensions.addEventListener('change', ({window}) => {
  //     console.log('Screen dimensions changed:', window);
  //   });
  //   return () => {
  //     subscription?.remove();
  //   };
  // }, []);

  return (
    <SafeAreaView>
      <StatusBar translucent barStyle="dark-content" />

      {loading ? (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#0000ff" />
        </View>
      ) : (
        <View style={{ marginBottom: 100 }}>
          <ScrollView>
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

                <Text
                  style={{
                    fontFamily: 'Montserrat-SemiBold',
                    fontSize: 17,
                    color: 'black',
                  }}
                >
                  Booking Summary
                </Text>
              </View>
            </View>
            <View style={{ padding: 10 }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: '#636363',
                    fontFamily: 'Montserrat-Medium',
                    marginVertical: 5,
                  }}
                >
                  Bookings Created At:{' '}
                  {moment(orderData.ordered_date)
                    .local()
                    .format('DD MMM YYYY, hh:mm A')}
                  {/* {moment(orderData.ordered_date).format('lll')} */}
                </Text>

                <TouchableOpacity
                  onPress={makeWhatsAppChat}
                  style={{ marginLeft: 15 }}
                >
                  <Ionicons name="logo-whatsapp" color="green" size={25} />
                </TouchableOpacity>
              </View>
              <View
                style={{
                  borderTopWidth: 0.9,
                  borderTopColor: '#cececeff',
                  borderBottomColor: '#cececeff',
                  borderBottomWidth: 0.9,
                  marginTop: 10,
                  borderStyle: 'dashed',
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      color: 'black',
                      marginVertical: 10,
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    OTP for this event
                  </Text>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'center',
                    }}
                  >
                    {orderData.otp
                      ?.toString()
                      .split('')
                      .map((digit, index) => (
                        <View
                          key={index}
                          style={{
                            paddingHorizontal: 5,
                            backgroundColor: '#256fe8',
                            marginHorizontal: 5,
                            borderRadius: 5,
                          }}
                        >
                          <Text
                            style={{
                              color: 'white',
                              fontSize: 12,
                              fontFamily: 'Montserrat-Medium',
                            }}
                          >
                            {digit}
                          </Text>
                        </View>
                      ))}
                  </View>
                </View>
              </View>
              <View style={{ marginTop: 10, marginBottom: 10 }}>
                <Text
                  style={{
                    fontSize: 14,
                    color: 'black',
                    fontFamily: 'Montserrat-SemiBold',
                  }}
                >
                  {orderData.product_data?.length +
                    orderData.service_data?.length +
                    orderData.tech_data?.length}{' '}
                  items in this order
                </Text>
              </View>
              <View>
                {orderData.product_data?.map((item, productIndex) => (
                  <View
                    key={productIndex}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: 10,
                      marginBottom: 5,
                    }}
                  >
                    <View style={{ flex: 0.2 }}>
                      <View
                        style={{
                          borderRadius: 50,
                          width: 50,
                          height: 50,
                          // borderWidth: 1,
                          // borderColor: '#e3e1e1',
                          borderRadius: 10,
                        }}
                      >
                        <Image
                          source={{
                            uri: Array.isArray(item.imageUrl)
                              ? item.imageUrl[0]
                              : item.imageUrl,
                          }}
                          style={{
                            width: '100%',
                            resizeMode: 'stretch',
                            height: '100%',
                            borderRadius: 50,
                          }}
                        />
                      </View>
                    </View>
                    <View style={{ flex: 0.6 }}>
                      <Text
                        style={{
                          fontSize: 13,
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                        }}
                      >
                        {item.productName}
                      </Text>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingTop: 10,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            color: '#ea5362',
                            fontFamily: 'Montserrat-SemiBold',
                          }}
                        >
                          Qty: {item.quantity}
                        </Text>
                        <Text
                          style={{
                            fontSize: 13,
                            color: 'black',
                            fontFamily: 'Montserrat-SemiBold',
                            marginLeft: 5,
                          }}
                        >
                          {' '}
                          ₹{formatAmount(item.productPrice)}/day
                        </Text>
                      </View>
                    </View>
                    <View
                      style={{
                        flex: 0.2,
                        alignItems: 'flex-end',
                        flexDirection: 'row',
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => makeCall(item.sellerId)}
                        style={{ marginLeft: 10 }}
                      >
                        <Ionicons
                          name="call-outline"
                          color="#3f51b5"
                          size={25}
                        />
                      </TouchableOpacity>
                      {/* <TouchableOpacity
                        onPress={() => makeCall(item.sellerId)}
                        style={{marginLeft: 15}}>
                        <Ionicons
                          name="logo-whatsapp"
                          color="green"
                          size={25}
                        />
                      </TouchableOpacity> */}
                    </View>
                  </View>
                ))}
                {orderData.service_data?.map((item, serviceIndex) => (
                  <View
                    key={serviceIndex}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: 10,
                      marginBottom: 5,
                    }}
                  >
                    <View style={{ flex: 0.2 }}>
                      <View
                        style={{
                          borderRadius: 50,
                          width: 50,
                          height: 50,
                          borderRadius: 10,
                        }}
                      >
                        <Image
                          source={{
                            uri: Array.isArray(item.imageUrl)
                              ? item.imageUrl[0]
                              : item.imageUrl,
                          }}
                          style={{
                            width: '100%',
                            resizeMode: 'stretch',
                            height: '100%',
                            borderRadius: 50,
                          }}
                        />
                      </View>
                    </View>
                    <View style={{ flex: 0.6 }}>
                      <Text
                        style={{
                          fontSize: 13,
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                        }}
                      >
                        {item.productName}
                      </Text>
                      {item.addons &&
                        item.addons.length > 0 &&
                        item.addons.map((addon, addonIndex) => (
                          <Text
                            key={`addon-${addonIndex}`}
                            style={{
                              fontSize: 12,
                              color: 'black',
                              marginTop: 3,
                              fontFamily: 'Montserrat-Medium',
                            }}
                          >
                            {addon.service_name} - ₹{formatAmount(addon.price)}
                          </Text>
                        ))}

                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingTop: 10,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            color: '#ea5362',
                            fontFamily: 'Montserrat-SemiBold',
                          }}
                        >
                          Qty: {item.quantity}
                        </Text>
                        <Text
                          style={{
                            fontSize: 13,
                            color: 'black',
                            marginLeft: 5,
                            fontFamily: 'Montserrat-SemiBold',
                          }}
                        >
                          {' '}
                          ₹{formatAmount(item.totalPrice)}/day
                        </Text>
                      </View>
                      {/* <TouchableOpacity style={{marginTop: 10}}>
                        <Ionicons name="call" color="black" size={20} />
                      </TouchableOpacity> */}
                    </View>
                    <View
                      style={{
                        flex: 0.2,
                        alignItems: 'flex-end',
                        flexDirection: 'row',
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => makeCall(item.sellerId)}
                        style={{ marginLeft: 10 }}
                      >
                        <Ionicons
                          name="call-outline"
                          color="#3f51b5"
                          size={25}
                        />
                      </TouchableOpacity>
                      {/* <TouchableOpacity
                        onPress={() => makeCall(item.sellerId)}
                        style={{marginLeft: 15}}>
                        <Ionicons
                          name="logo-whatsapp"
                          color="green"
                          size={25}
                        />
                      </TouchableOpacity> */}
                    </View>
                  </View>
                ))}
                {orderData.tech_data?.map((item, productIndex) => (
                  <View
                    key={productIndex}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: 10,
                      marginBottom: 5,
                    }}
                  >
                    <View style={{ flex: 0.2 }}></View>
                    <View style={{ flex: 0.6 }}>
                      <Text
                        style={{
                          fontSize: 13,
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                        }}
                      >
                        {item.service_name}
                      </Text>
                      <View
                        style={{ flexDirection: 'row', alignItems: 'center' }}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            marginTop: 5,
                            color: '#ea5362',
                            fontFamily: 'Montserrat-SemiBold',
                          }}
                        >
                          Qty: {item.quantity}
                        </Text>
                        <Text
                          style={{
                            fontSize: 13,
                            color: 'black',
                            marginLeft: 5,
                            fontFamily: 'Montserrat-SemiBold',
                          }}
                        >
                          {' '}
                          ₹{formatAmount(item.price)}/day
                        </Text>
                      </View>
                    </View>
                    <View
                      style={{
                        flex: 0.2,
                        alignItems: 'flex-end',
                        flexDirection: 'row',
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => makeCall(item.sellerId)}
                        style={{ marginLeft: 10 }}
                      >
                        <Ionicons
                          name="call-outline"
                          color="#3f51b5"
                          size={25}
                        />
                      </TouchableOpacity>
                      {/* <TouchableOpacity
                        onPress={() => makeCall(item.sellerId)}
                        style={{marginLeft: 15}}>
                        <Ionicons
                          name="logo-whatsapp"
                          color="green"
                          size={25}
                        />
                      </TouchableOpacity> */}
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <View style={{ marginHorizontal: 10 }}>
              <Image
                source={require('../../../assets/close-up.jpg')}
                resizeMode="cover"
                style={{
                  width: deviceWidth - 20,
                  height: 135,
                  borderRadius: 5,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  justifyContent: 'center',
                  alignItems: 'center',
                  paddingHorizontal: 10, // Optional for text padding
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    color: 'white',
                    textAlign: 'center',
                    fontFamily: 'Montserrat-SemiBold',
                  }}
                >
                  LET'S FIGHT
                </Text>
                <Text
                  style={{
                    fontSize: 20,
                    color: '#fdb33a',
                    textAlign: 'center',
                    fontFamily: 'Montserrat-ExtraBold',
                  }}
                >
                  HUNGER!
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: 'white',
                    textAlign: 'center',
                    fontFamily: 'Montserrat-Medium',
                  }}
                >
                  DONATE NOW AND SAVE THEIR LIFE
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: 'white',
                    textAlign: 'center',
                    fontFamily: 'Montserrat-Medium',
                  }}
                >
                  MORE INFORMATION AT OUR WEBSITE
                </Text>
                <TouchableOpacity
                  style={{ marginTop: 5 }}
                  onPress={() =>
                    Linking.openURL(
                      'https://kadagamfoundation.org/activities/food-donation',
                    )
                  }
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: '#f2f2f2',
                      textAlign: 'center',
                      fontFamily: 'Montserrat-SemiBold',
                      backgroundColor: '#ad2b2b',
                      borderRadius: 5,
                      padding: 5,
                      // width: 115,
                      flexDirection: 'row', // to align icon and text
                      alignItems: 'center', // to center items in row
                      justifyContent: 'center', // center content horizontally
                    }}
                  >
                    <MaterialIcons name="fastfood" size={14} color="#f2f2f2" />{' '}
                    DONATE FOOD
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            <View
              style={{
                marginBottom: 5,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: 'black',
                  fontFamily: 'Montserrat-SemiBold',
                  padding: 10,
                }}
              >
                Bill details
              </Text>
              <View
                style={{
                  borderTopColor: '#f5f5f5',
                  borderTopWidth: 1,
                  marginBottom: 5,
                }}
              ></View>
              <View style={{ padding: 10 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}
                >
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontSize: 13,
                        fontFamily: 'Montserrat-Medium',
                      }}
                    >
                      Total
                    </Text>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontSize: 13,
                        fontFamily: 'Montserrat-Medium',
                      }}
                    >
                      ₹{formatAmount(orderData?.cart_total, 2)}
                    </Text>
                  </View>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 10,
                  }}
                >
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontSize: 13,
                        fontFamily: 'Montserrat-Medium',
                      }}
                    >
                      Event Days
                    </Text>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontSize: 13,
                        fontFamily: 'Montserrat-Medium',
                      }}
                    >
                      {orderData?.number_of_days} Days
                    </Text>
                  </View>
                </View>
                <View
                  style={{
                    borderColor: 'black',
                    borderWidth: 0.3,
                    marginVertical: 15,
                    borderStyle: 'dashed',
                  }}
                ></View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}
                >
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontSize: 13,
                        fontFamily: 'Montserrat-Medium',
                      }}
                    >
                      Base Amount
                    </Text>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontSize: 13,
                        fontFamily: 'Montserrat-Medium',
                      }}
                    >
                      ₹{formatAmount(orderData?.base_amount, 2)}
                    </Text>
                  </View>
                </View>
                {userDataFromContext?.company_profile[0]?.company_type !==
                  'Others' && (
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      marginTop: 10,
                    }}
                  >
                    <View>
                      <Text
                        style={{
                          color: 'black',
                          fontSize: 13,
                          fontFamily: 'Montserrat-Medium',
                        }}
                      >
                        TDS Charges (2%)
                      </Text>
                    </View>
                    <View>
                      <Text
                        style={{
                          color: 'black',
                          fontSize: 13,
                          fontFamily: 'Montserrat-Medium',
                        }}
                      >
                        ₹{formatAmount(orderData?.tds_deduction, 2)}
                      </Text>
                    </View>
                  </View>
                )}
                {userDataFromContext?.company_profile[0]?.company_type !==
                  'Others' && (
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      marginTop: 10,
                    }}
                  >
                    <View>
                      <Text
                        style={{
                          color: 'black',
                          fontSize: 13,
                          fontFamily: 'Montserrat-Medium',
                        }}
                      >
                        Amount After TDS Deduction
                      </Text>
                    </View>
                    <View>
                      <Text
                        style={{
                          color: 'black',
                          fontSize: 13,
                          fontFamily: 'Montserrat-Medium',
                        }}
                      >
                        ₹{formatAmount(orderData?.amount_after_deduction, 2)}
                      </Text>
                    </View>
                  </View>
                )}
                {/* <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 10,
                  }}>
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 13,
                      }}>
                      GST (18%)
                    </Text>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                      }}>
                      ₹{formatAmount(orderData?.gst_applied_value, 2)}
                    </Text>
                  </View>
                </View> */}

                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 10,
                  }}
                >
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 13,
                      }}
                    >
                      CGST (9%)
                    </Text>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                      }}
                    >
                      <MaterialIcons
                        name="currency-rupee"
                        size={14}
                        color="black"
                      />
                      {formatAmount(orderData?.gst_applied_value / 2, 2)}
                    </Text>
                  </View>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 10,
                  }}
                >
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 13,
                      }}
                    >
                      SGST (9%)
                    </Text>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 14,
                      }}
                    >
                      <MaterialIcons
                        name="currency-rupee"
                        size={13}
                        color="black"
                      />
                      {formatAmount(orderData?.gst_applied_value / 2, 2)}
                    </Text>
                  </View>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 10,
                  }}
                >
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-SemiBold',
                        fontSize: 15,
                      }}
                    >
                      Bill total
                    </Text>
                  </View>
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-SemiBold',
                        fontSize: 15,
                      }}
                    >
                      {' '}
                      ₹{formatAmount(orderData?.paid_amount, 2)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
            {/* <View
              style={{
                borderColor: '#f7f6fd',
                borderWidth: 2,
                marginBottom: 5,
              }}></View> */}
            <View
              style={{
                backgroundColor: 'yellow',
                // elevation: 1,
                paddingVertical: 10,
              }}
            >
              <TouchableOpacity
                // style={{flex: 0.5}}
                onPress={() => {
                  navigation.navigate('InvoiceFormat', {
                    bookingInfo: orderData,
                  });
                }}
              >
                <Text
                  style={{
                    color: '#053879',
                    fontSize: 14,
                    fontFamily: 'Montserrat-Medium',
                    textAlign: 'center',
                  }}
                >
                  <MaterialCommunityIcons
                    name="file-document"
                    size={20}
                    color="#053879"
                  />{' '}
                  View Invoice
                </Text>
              </TouchableOpacity>
            </View>
            {/* <View
              style={{
                borderColor: '#f7f6fd',
                borderWidth: 2,
                marginBottom: 5,
              }}></View> */}
            <View
              style={{
                marginBottom: 5,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  // color: 'black',
                  fontFamily: 'Montserrat-SemiBold',
                  padding: 10,
                  color: 'black',
                }}
              >
                Order details
              </Text>
              <View
                style={{
                  borderTopColor: '#c9c9c9ff',
                  borderTopWidth: 1,
                  marginBottom: 5,
                }}
              ></View>
              <View style={{ padding: 10 }}>
                <Text
                  style={{
                    fontSize: 12,
                    color: 'black',
                    fontFamily: 'Montserrat-SemiBold',
                  }}
                >
                  Order id
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: 'black',
                    fontFamily: 'Montserrat-Medium',
                    marginVertical: 3,
                  }}
                >
                  {orderData?.order_id}
                  {/* INV{orderData?._id?.slice(-6)?.toUpperCase()} */}
                </Text>
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Event Name
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    {orderData?.event_name}
                  </Text>
                </View>
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Payment
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    {orderData?.payment_method}
                  </Text>
                </View>
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Receiver
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      // color: '#ff6666',
                      fontFamily: 'Montserrat-Medium',
                      //
                    }}
                  >
                    {orderData?.receiver_name},
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    +91 {orderData?.receiver_mobilenumber},
                  </Text>
                </View>
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Address
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      // color: '#ff6666',
                      fontFamily: 'Montserrat-Medium',
                      //
                    }}
                  >
                    {orderData?.venue_name},
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    {orderData?.event_location},
                  </Text>
                </View>
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Event Date
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    Start Date - {orderData?.event_start_date}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    End Date - {orderData?.event_end_date}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    Event Main Date - {orderData?.event_date}
                  </Text>
                </View>
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Event Time
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    Start Time - {orderData?.event_start_time}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    End Time - {orderData?.event_end_time}
                  </Text>
                </View>
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Rehearsal Date
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    {orderData?.rehearsal_date}
                  </Text>
                </View>
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Rehearsal Time
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    Start Time - {orderData?.rehearsal_start_time}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    End Time - {orderData?.rehearsal_end_time}
                  </Text>
                </View>
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Setup Date
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    Start Date - {orderData?.setup_start_date}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    End Date - {orderData?.setup_end_date}
                  </Text>
                </View>
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Setup Timing
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    Start Time - {orderData?.setup_start_time}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                    }}
                  >
                    End Time - {orderData?.setup_end_time}
                  </Text>
                </View>
                {orderData?.upload_invitation && (
                  <View
                    style={{
                      marginTop: 10,
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        color: 'black',
                        flex: 0.6,
                        fontFamily: 'Montserrat-SemiBold',
                      }}
                    >
                      Invitation
                    </Text>
                    <View style={{ flex: 0.6, alignItems: 'flex-end' }}>
                      <Image
                        source={{ uri: orderData?.upload_invitation }}
                        style={{
                          width: 100,
                          height: 100,
                        }}
                        resizeMode="stretch"
                      />
                    </View>
                  </View>
                )}
                {orderData?.upload_gatepass && (
                  <View
                    style={{
                      marginTop: 10,
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        flex: 0.6,
                        color: 'black',
                        fontFamily: 'Montserrat-SemiBold',
                      }}
                    >
                      Gate pass
                    </Text>
                    <View style={{ flex: 0.6, alignItems: 'flex-end' }}>
                      <Image
                        source={{ uri: orderData?.upload_gatepass }}
                        style={{
                          width: 100,
                          height: 100,
                        }}
                        resizeMode="stretch"
                      />
                    </View>
                  </View>
                )}
                {orderData?.order_status === 'Order Cancelled' && (
                  <View
                    style={{
                      padding: 10,
                      marginTop: 10,
                      borderStyle: 'dotted',
                      borderWidth: 1,
                      borderColor: '#b10000ee',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        color: '#b10000ee',
                        fontFamily: 'Montserrat-SemiBold',
                      }}
                    >
                      Reason For Cancelled
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: '#b10000ee',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                      }}
                    >
                      {orderData?.cancel_reason}
                    </Text>
                    <Text
                      style={{
                        fontSize: 10,
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                      }}
                    >
                      {orderData?.cancelled_date}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </ScrollView>
          <View
            style={{
              backgroundColor: '#f5f5f5',
              flexDirection: 'row',
              elevation: 2,
              borderTopColor: '#eeeeeeff',
              borderTopWidth: 1,
              padding: 15,
            }}
          >
            <View style={{ flex: 0.5 }}>{handlingEventStatus()}</View>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('Raise Ticket', {
                  order: orderData.product_data,
                  eventid: orderData._id,
                });
              }}
              style={{ flex: 0.5 }}
            >
              <Text
                style={{
                  color: '#053879',
                  fontSize: 14,
                  fontFamily: 'Montserrat-Medium',
                  textAlign: 'center',
                }}
              >
                <FontAwesome6 name="ticket" size={20} color="#053879" /> Raise
                Ticket
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      {/* CANCEL EVENT POPUP */}
      <Modal visible={isOpenModal}>
        <View
          style={{
            width: '100%',
            backgroundColor: 'white',
            borderRadius: 5,
            paddingVertical: 10,
            paddingHorizontal: 20,
            // height: 700,
          }}
        >
          <View>
            <ScrollView>
              <View style={{ flexDirection: 'row' }}>
                <View style={{ flex: 0.9 }}>
                  <Text
                    style={{
                      fontSize: 15,
                      marginTop: 10,
                      color: 'black',
                      textAlign: 'center',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    CANCELLATION FEES AND REFUNDS POLICY
                  </Text>
                </View>
                <View style={{ flex: 0.1 }}>
                  <TouchableOpacity
                    onPress={() => setIsOpenModal(false)}
                    style={{
                      marginVertical: 10,
                      flexDirection: 'row',
                      justifyContent: 'center',
                    }}
                  >
                    <AntDesign name="closecircle" size={25} color="black" />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.subHeader}></Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Cancellation Window:</Text> Customers
                may cancel their order within 48 hours of placing the order.
                Cancellations made after this period may not be eligible for a
                full refund.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>A. Cancellation Fees:</Text> If a
                cancellation is requested, a 20% cancellation fee will be
                applied to cover processing and administrative costs.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>B. Refund Policy:</Text>{' '}
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Full Refund:</Text>Eligible
                cancellations made within the specified cancellation Fees, And
                window will receive a full refund, processed within 7 business
                days.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Partial Refund:</Text> If a product is
                returned due to defects, the Company may issue a partial refund
                after an assessment of the product’s condition.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>C. Late Fees:</Text> In the event of a
                late payment, the Customer will be liable to pay a late fee of [
                or Amount] for each day the payment is delayed beyond the due
                date.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>D. Rental Fees:</Text>
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Rental Amount:</Text> The Customer
                agrees to pay a rental fee of [or Amount] for the entire rental
                duration.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Due Dates:</Text> Payment must be made
                in advance on or before the first day of the rental period.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>E. Rental Period:</Text>
                The rental period will commence on [Start Date] and conclude on
                [End Date]. The Customer is responsible for returning the rented
                equipment by the end of the rental period. Late returns may
                incur additional fees.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>
                  F. Notification of Cancellation:
                </Text>
                To cancel an order, customers must notify NithyaEvent by sending
                an email to support@nithyaevent.com with their order details.
              </Text>
              <Text style={styles.subHeader}>
                9. ADDITIONAL CHARGES AND DELIVERY
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Additional Charges:</Text> Any
                additional costs incurred, such as equipment damages, loss, or
                extended rental periods, will be billed separately. These
                charges are due upon receipt of the invoice and must be settled
                before any future rentals or services can be processed.
              </Text>
              <Text style={styles.listItem}>
                - <Text style={styles.bold}>Delivery:</Text>The equipment will
                be delivered to [Specific Location, e.g., &quot;Renter&#39;s
                business address&quot;] on [Delivery Date]. All delivery-related
                costs will be borne by [the responsible party, e.g., &quot;the
                Renter&quot; or &quot;the Owner&quot;]. If delivery fees are
                applicable, they will be specified during the order confirmation
                process.
              </Text>
              <Text style={styles.subHeader}>10. RETURN AND LATE RETURNS</Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Return:</Text> At the end of the
                rental period, the Renter shall return the equipment to
                [Specific Return Location, e.g., &quot;Owner&#39;s primary
                business location&quot;] no later than [End Date as mentioned in
                Rental Period]. The equipment must be returned in the same
                condition as it was at the beginning of the rental period,
                allowing for regular wear and tear.
              </Text>
              <Text style={styles.listItem}>
                - <Text style={styles.bold}>Late Returns:</Text>If the Renter
                fails to return the equipment by the specified date, a late fee
                of [₹ or $ Amount] will be charged for each day of delay. If the
                equipment is not returned within [specific time, e.g., &quot;one
                days&quot;] after the due date, the equipment will be considered
                stolen, and appropriate legal actions may be taken.
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 0.1 }}>
                  <Checkbox
                    status={checked ? 'checked' : 'unchecked'}
                    onPress={() => {
                      setChecked(!checked);
                    }}
                  />
                </View>
                <View style={{ flex: 0.9 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginTop: 6,
                    }}
                  >
                    By clicking here, I state that I have read and understood
                    the cancellation policy.
                  </Text>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  marginTop: 30,
                  justifyContent: 'space-between',
                  paddingHorizontal: 30,
                  marginBottom: 150,
                }}
              >
                <TouchableOpacity
                  onPress={cancelOrder}
                  style={{
                    backgroundColor: '#ad2b2b',
                    // backgroundColor: '#FFC107',
                    paddingVertical: 10,
                    borderRadius: 5,
                    paddingHorizontal: 10,
                  }}
                >
                  <Text
                    style={{
                      color: 'white',
                      textAlign: 'center',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Cancel Event
                  </Text>
                </TouchableOpacity>
                {/* <TouchableOpacity
                      onPress={cancelOrder}
                      style={{
                        backgroundColor: '#cdcdcd',
                        paddingVertical: 10,
                        paddingHorizontal: 15,
                        borderRadius: 5,
                      }}>
                      <Text
                        style={{
                          color: 'white',
                          textAlign: 'center',
                          fontFamily: 'Montserrat-SemiBold',
                        }}>
                        Reschedule Event
                      </Text>
                    </TouchableOpacity> */}
              </View>
            </ScrollView>{' '}
          </View>
        </View>
      </Modal>
      {/* RESCHEDULE EVENT POPUP */}
      <Modal visible={openReschedule}>
        <TouchableOpacity
          onPress={() => setOpenReschedule(false)}
          style={{
            marginVertical: 10,
            flexDirection: 'row',
            justifyContent: 'center',
          }}
        >
          <AntDesign name="closecircle" size={25} color="black" />
        </TouchableOpacity>
        <View
          style={{
            width: '100%',
            backgroundColor: 'white',
            borderRadius: 5,
            paddingVertical: 10,
            paddingHorizontal: 20,
            height: 700,
          }}
        >
          <ScrollView>
            <Text
              style={{
                fontSize: 15,
                marginTop: 10,
                color: 'black',
                textAlign: 'center',
                fontFamily: 'Montserrat-SemiBold',
              }}
            >
              RESCHDEULING POLICY
            </Text>
            <View style={{ marginVertical: 10 }}>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Cancellation Window:</Text> Customers
                may cancel their order within 48 hours of placing the order.
                Cancellations made after this period may not be eligible for a
                full refund.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>A. Cancellation Fees:</Text> If a
                cancellation is requested, a 20% cancellation fee will be
                applied to cover processing and administrative costs.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>B. Refund Policy:</Text>{' '}
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Full Refund:</Text>Eligible
                cancellations made within the specified cancellation Fees, And
                window will receive a full refund, processed within 7 business
                days.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Partial Refund:</Text> If a product is
                returned due to defects, the Company may issue a partial refund
                after an assessment of the product’s condition.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>C. Late Fees:</Text> In the event of a
                late payment, the Customer will be liable to pay a late fee of [
                or Amount] for each day the payment is delayed beyond the due
                date.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>D. Rental Fees:</Text>
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Rental Amount:</Text> The Customer
                agrees to pay a rental fee of [or Amount] for the entire rental
                duration.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Due Dates:</Text> Payment must be made
                in advance on or before the first day of the rental period.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>E. Rental Period:</Text>
                The rental period will commence on [Start Date] and conclude on
                [End Date]. The Customer is responsible for returning the rented
                equipment by the end of the rental period. Late returns may
                incur additional fees.
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>
                  F. Notification of Cancellation:
                </Text>
                To cancel an order, customers must notify NithyaEvent by sending
                an email to support@nithyaevent.com with their order details.
              </Text>
              <Text style={styles.subHeader}>
                9. ADDITIONAL CHARGES AND DELIVERY
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Additional Charges:</Text> Any
                additional costs incurred, such as equipment damages, loss, or
                extended rental periods, will be billed separately. These
                charges are due upon receipt of the invoice and must be settled
                before any future rentals or services can be processed.
              </Text>
              <Text style={styles.listItem}>
                - <Text style={styles.bold}>Delivery:</Text>The equipment will
                be delivered to [Specific Location, e.g., &quot;Renter&#39;s
                business address&quot;] on [Delivery Date]. All delivery-related
                costs will be borne by [the responsible party, e.g., &quot;the
                Renter&quot; or &quot;the Owner&quot;]. If delivery fees are
                applicable, they will be specified during the order confirmation
                process.
              </Text>
              <Text style={styles.subHeader}>10. RETURN AND LATE RETURNS</Text>
              <Text style={styles.listItem}>
                <Text style={styles.bold}>Return:</Text> At the end of the
                rental period, the Renter shall return the equipment to
                [Specific Return Location, e.g., &quot;Owner&#39;s primary
                business location&quot;] no later than [End Date as mentioned in
                Rental Period]. The equipment must be returned in the same
                condition as it was at the beginning of the rental period,
                allowing for regular wear and tear.
              </Text>
              <Text style={styles.listItem}>
                - <Text style={styles.bold}>Late Returns:</Text>If the Renter
                fails to return the equipment by the specified date, a late fee
                of [₹ or $ Amount] will be charged for each day of delay. If the
                equipment is not returned within [specific time, e.g., &quot;one
                days&quot;] after the due date, the equipment will be considered
                stolen, and appropriate legal actions may be taken.
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 0.1 }}>
                  <Checkbox
                    status={checked ? 'checked' : 'unchecked'}
                    onPress={() => {
                      setChecked(!checked);
                    }}
                  />
                </View>
                <View style={{ flex: 0.9 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginTop: 6,
                    }}
                  >
                    By clicking here, I state that I have read and understood
                    the cancellation policy.
                  </Text>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  marginTop: 30,
                  justifyContent: 'space-between',
                  // paddingHorizontal: 30,
                }}
              >
                <TouchableOpacity
                  onPress={cancelOrder}
                  style={{
                    backgroundColor: '#ad2b2b',
                    // backgroundColor: '#FFC107',
                    paddingVertical: 10,
                    borderRadius: 5,
                    paddingHorizontal: 10,
                  }}
                >
                  <Text
                    style={{
                      color: 'white',
                      textAlign: 'center',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Cancel Event
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={rescheduleEvent}
                  style={{
                    backgroundColor: '#609ecc',
                    paddingVertical: 10,
                    paddingHorizontal: 15,
                    borderRadius: 5,
                  }}
                >
                  <Text
                    style={{
                      color: 'white',
                      textAlign: 'center',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                  >
                    Reschedule Event
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    // backgroundColor: 'rgba(255, 255, 255, 0.8)',
    // justifyContent: 'center',
    // alignItems: 'center',
    // zIndex: 1000,
    flex: 1,
    marginTop: 100,
  },
  container: {
    width: '100%',
    height: '100%',
    backgroundColor: 'white    ',
    borderRadius: 10,
    padding: 10,
  },
  text: {
    color: 'black',
    fontSize: 16,
  },
  subHeader: {
    fontSize: 15,
    marginVertical: 8,
    color: '#4f4f4f',
    textAlign: 'justify',
    fontFamily: 'Montserrat-SemiBold',
  },
  listItem: {
    fontSize: 13,
    lineHeight: 24,
    marginBottom: 4,
    color: '#555',
    textAlign: 'justify',
    fontFamily: 'Montserrat-Medium',
  },
  bold: {
    fontFamily: 'Montserrat-SemiBold',
  },
});
