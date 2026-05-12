import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Alert,
  StatusBar,
} from 'react-native';
import React, { useState, useEffect } from 'react';
// import {bookingHistory} from '../../data/global-data';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
// import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiUrl } from '../../api-services/api-constants';
import moment from 'moment';
import { useUserContext } from '../../utilities/UserContext';
import THEMECOLOR from '../../utilities/color';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatAmount } from '../../utilities/formatAmount';

export default function Booking() {
  useBackHandler();
  const navigation = useNavigation();
  const { userDataFromContext } = useUserContext();
  const [allOrderData, setAllOrder] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const getAllBookings = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_USER_ORDER}${userDataFromContext?._id}`,
      );
      if (res.status === 200) {
        setAllOrder(res.data.userOrder);
      }
    } catch (error) {
      console.log('error');
    } finally {
      setLoading(false);
    }
  };
  const onRefresh = async () => {
    setRefreshing(true); // Start refreshing
    try {
      const res = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_USER_ORDER}${userDataFromContext?._id}`,
      );
      if (res.status === 200) {
        setAllOrder(res.data.userOrder);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh data');
      console.error('Error refreshing bookings:', error);
    } finally {
      setRefreshing(false); // Stop refreshing
    }
  };

  useEffect(() => {
    getAllBookings();
  }, [userDataFromContext?._id]);

  // console.log('context store value in booking', userDataFromContext);

  // console.log('user', user);

  // console.log(
  //   'allbooking>>>',
  //   allOrderData.map(e => e.service_data),
  // );
  console.log('allOrderData', allOrderData);

  // const handlingEventStatus = orderData => {
  //   const todayMoment = moment().startOf('day');
  //   const eventStart = moment(orderData.event_start_date, 'DD-MM-YYYY').startOf(
  //     'day',
  //   );
  //   const eventEnd = moment(orderData.event_end_date, 'DD-MM-YYYY').startOf(
  //     'day',
  //   );

  //   // ✅ 1️⃣ Check if today is event start date
  //   if (todayMoment.isSame(eventStart, 'day')) {
  //     return (
  //       <View>
  //         <Text
  //           style={{
  //             fontSize: 12,
  //             color: '#b58800',
  //             fontFamily: 'Montserrat-Medium',
  //             textAlign: 'center',
  //           }}>
  //           Event Started
  //         </Text>
  //       </View>
  //     );
  //   }

  //   // ✅ 2️⃣ Check if today is event end date
  //   if (todayMoment.isSame(eventEnd, 'day')) {
  //     return (
  //       <View>
  //         <Text
  //           style={{
  //             fontSize: 12,
  //             color: '#0a580d',
  //             fontFamily: 'Montserrat-Medium',
  //             textAlign: 'center',
  //           }}>
  //           Event Ended
  //         </Text>
  //       </View>
  //     );
  //   }

  //   // ✅ 3️⃣ Event Completed: today after event end date
  //   if (todayMoment.isAfter(eventEnd, 'day')) {
  //     return (
  //       <View>
  //         <Text
  //           style={{
  //             fontSize: 12,
  //             color: '#0a580d',
  //             fontFamily: 'Montserrat-Medium',
  //             textAlign: 'center',
  //           }}>
  //           Event Completed
  //         </Text>
  //       </View>
  //     );
  //   }

  //   // ✅ 4️⃣ Event Ongoing: today is between start and end date
  //   if (
  //     todayMoment.isAfter(eventStart, 'day') &&
  //     todayMoment.isBefore(eventEnd, 'day')
  //   ) {
  //     return (
  //       <View>
  //         <Text
  //           style={{
  //             fontSize: 12,
  //             color: '#b58800',
  //             fontFamily: 'Montserrat-Medium',
  //             textAlign: 'center',
  //           }}>
  //           Event Ongoing
  //         </Text>
  //       </View>
  //     );
  //   }

  //   // ✅ 5️⃣ Order Cancelled
  //   if (orderData.order_status === 'Order Cancelled') {
  //     return (
  //       <Text
  //         style={{
  //           color: '#DC2626',
  //           fontSize: 12,
  //           fontFamily: 'Montserrat-Medium',
  //           textAlign: 'center',
  //         }}>
  //         Event Cancelled
  //       </Text>
  //     );
  //   }

  //   // ✅ 6️⃣ Order Rescheduled
  //   if (orderData.order_status === 'Order Rescheduled') {
  //     return (
  //       <Text
  //         style={{
  //           color: '#F97316',
  //           fontSize: 12,
  //           fontFamily: 'Montserrat-Medium',
  //           textAlign: 'center',
  //         }}>
  //         Event Rescheduled
  //       </Text>
  //     );
  //   }

  //   // ✅ 9️⃣ By default:   allow reschedule
  //   if (orderData.order_status === 'Order Placed') {
  //     return (
  //       <Text
  //         style={{
  //           color: '#06B6D4',
  //           fontSize: 12,
  //           fontFamily: 'Montserrat-Medium',
  //           textAlign: 'center',
  //         }}>
  //         Order Placed
  //       </Text>
  //     );
  //   }

  //   return null; // Default fallback
  // };

  const handlingEventStatus = (orderData) => {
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
            fontSize: 12,
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}>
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
            fontSize: 12,
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}>
          Event Rescheduled
        </Text>
      );
    }

    // Event Completed
    if (nowMoment.isSameOrAfter(eventEnd)) {
      return (
        <Text
          style={{
            fontSize: 12,
            color: '#0a580d',
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}>
          Event Completed
        </Text>
      );
    }

    // Event Ongoing
    if (nowMoment.isAfter(eventStart) && nowMoment.isBefore(eventEnd)) {
      return (
        <Text
          style={{
            fontSize: 12,
            color: '#b58800',
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}>
          Event Ongoing
        </Text>
      );
    }

    // Event Started
    if (nowMoment.isSame(eventStart, 'minute')) {
      // or 'second' for more precision
      return (
        <Text
          style={{
            fontSize: 12,
            color: '#b58800',
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}>
          Event Started
        </Text>
      );
    }

    // Allow Cancel if more than 48 hrs before start
    if (
      orderData.order_status === 'Order Placed' &&
      nowMoment.isSameOrBefore(date48HoursBefore)
    ) {
      return (

        <Text
          style={{
            color: '#ad2b2b',
            fontSize: 12,
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}>
          Event Not Yet Started
        </Text>

      );
    }

    // Allow Reschedule if more than 24 hrs before start
    if (
      orderData.order_status === 'Order Placed' &&
      nowMoment.isSameOrBefore(date24HoursBefore)
    ) {
      return (

        <Text
          style={{
            color: '#ad2b2b',
            fontSize: 12,
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
          }}>
          Event Not Yet Started
        </Text>
      );
    }

    // Default: Allow reschedule if future event
    if (nowMoment.isBefore(eventStart)) {
      return (
        <TouchableOpacity>
          <Text
            style={{
              color: '#ad2b2b',
              fontSize: 12,
              fontFamily: 'Montserrat-Medium',
              textAlign: 'center',
            }}>
            Order Placed
          </Text>
        </TouchableOpacity>
      );
    }

    return null;
  };

  return (
    <SafeAreaView style={{ backgroundColor: 'white', height: '100%' }}>
      <StatusBar translucent barStyle="dark-content" />
      {loading ? (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#0000ff" />
        </View>
      ) : (
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }>
          {allOrderData.length === 0 ? (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                padding: 20,
              }}>
              <Entypo name="shopping-bag" size={25} color="#adadad" />
              <Text
                style={{
                  fontSize: 15,
                  color: '#adadad',
                  fontFamily: 'Montserrat-Medium',
                  marginTop: 10,
                }}>
                You have not made any bookings yet
              </Text>
            </View>
          ) : (
            <View style={{ padding: 10 }}>
              {allOrderData.map(item => (
                <View
                  key={item._id}
                  style={{
                    backgroundColor: 'white',
                    marginBottom: 10,
                    borderRadius: 7,
                    borderColor: '#eee',
                    borderWidth: 1,
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: 10,
                      marginBottom: 5,
                    }}>
                    {/* <View style={{ flex: 0.2 }}>
                      <View
                        style={{
                          backgroundColor: '#c3c3c3',
                          borderRadius: 50,
                          width: 40,
                          height: 40,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                        <FontAwesome 
                          name="flag-checkered"
                          size={25}
                          color="white"
                        />
                      </View>
                    </View> */}
                    <View style={{ flex: 0.6 }}>
                      <Text
                        style={{
                          fontSize: 13,
                          color: 'black',
                          fontFamily: 'Montserrat-SemiBold',
                        }}>
                        {item?.order_id}
                        {/* INV{item?._id?.slice(-6)?.toUpperCase()} */}
                      </Text>
                      {/* 
                      <View style={{flexDirection: 'row', marginTop: 10}}>
                        <Text
                          style={{
                            fontSize: 13,
                            color: 'black',
                            fontFamily: 'Montserrat-Medium',
                          }}>
                          ₹ {formatAmount(item.paid_amount, 2)}
                        </Text>
                        <Entypo name="dot-single" size={20} color="gray" />
                        <Text
                          style={{
                            fontSize: 13,
                            color: 'black',
                            fontFamily: 'Montserrat-Medium',
                          }}>
                          {moment(item.ordered_date).format('lll')}
                        </Text>
                      </View> */}
                    </View>
                    <View
                      style={{
                        flex: 0.4,
                        flexDirection: 'row',
                        justifyContent: 'flex-end',
                      }}>
                      {handlingEventStatus(item)}
                      {/* <Text
                        style={{
                          color:
                            item.order_status === 'Order Placed'
                              ? '#06B6D4'
                              : item.order_status === 'Order Delivered'
                              ? '#009688'
                              : item.order_status === 'Order Cancelled'
                              ? '#DC2626'
                              : item.order_status === 'Order Rescheduled'
                              ? '#F97316'
                              : '#3b3b3b',
                          // 'black',
                          // marginTop: 5,
                          fontSize: 12,
                          fontFamily: 'Montserrat-Medium',
                        }}>
                       
                       
                        {item.order_status === 'Order Placed'
                          ? 'On progress'
                          : item.order_status === 'Order Cancelled'
                          ? 'Cancelled'
                          : item.order_status === 'Order Rescheduled'
                          ? 're scheduled'
                          : 'Completed'}
                      </Text> */}
                    </View>
                    <TouchableOpacity
                      style={{
                        flex: 0.2,
                        flexDirection: 'row',
                        justifyContent: 'center',
                      }}
                      onPress={() =>
                        navigation.navigate('Booking Summary', {
                          orderHistory: item,
                        })
                      }>
                      <AntDesign
                        name="eyeo"
                        size={20}
                        color="white"
                        style={{
                          backgroundColor: '#C026D3',
                          padding: 5,
                          borderRadius: 5,
                        }}
                      />
                    </TouchableOpacity>
                  </View>
                  {/* <View
                    style={{
                      borderTopColor: '#f9f9f9',
                      borderTopWidth: 1,
                      paddingTop: 5,
                      marginBottom: 5,
                    }}></View>
                  <View
                    style={{
                      flexDirection: 'row',
                      marginBottom: 10,
                      paddingLeft: 5,
                      paddingRight: 5,
                    }}>
                    {item.product_data?.slice(0, 2).map(ele => (
                      <Image
                        key={ele.id}
                        source={{
                          uri: ele?.imageUrl,
                        }}
                        style={{
                          flex: 0.2,
                          borderWidth: 1,
                          borderColor: '#e3e1e1',
                          paddingVertical: 10,
                          height: 80,
                          borderRadius: 10,
                          resizeMode: 'cover',
                          margin: 4,
                        }}
                      />
                    ))}
                    {item.service_data?.slice(0, 2).map((ele, eleIndex) => (
                      <Image
                        key={eleIndex}
                        source={{
                          uri: ele?.storeImage,
                        }}
                        style={{
                          flex: 0.2,
                          borderWidth: 1,
                          borderColor: '#e3e1e1',
                          paddingVertical: 10,
                          height: 80,
                          borderRadius: 10,
                          resizeMode: 'cover',
                          margin: 4,
                        }}
                      />
                    ))}
                    {item.product_data?.length + item.service_data?.length >
                      4 && (
                      <View
                        style={{
                          flex: 0.2,
                          height: 80,
                          borderRadius: 10,
                          margin: 4,
                          justifyContent: 'center',
                          alignItems: 'center',
                          backgroundColor: '#efefef',
                        }}>
                        <Text
                          style={{
                            color: '#575757',
                            fontFamily: 'Montserrat-SemiBold',
                          }}>
                          +
                          {item?.product_data?.length +
                            item.service_data?.length -
                            4}
                        </Text>
                      </View>
                    )}
                  </View> */}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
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
