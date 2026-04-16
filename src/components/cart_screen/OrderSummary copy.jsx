import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  TextInput,
  ActivityIndicator,
  Alert,
  StatusBar,
} from 'react-native';
import React, {useState, useEffect, useRef} from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import moment from 'moment';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import {useDispatch, useSelector} from 'react-redux';
import axios from 'axios';
import {apiUrl} from '../../api-services/api-constants';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {clearCart} from '../../state-management/cartSlice';
import {clearServiceCart} from '../../state-management/serviceCartSlice';
import {Modal} from 'react-native-paper';
// import MapView, { Marker } from 'react-native-maps';
import {useUserContext} from '../../utilities/UserContext';
import {useAddressContext} from '../../utilities/AddressContext';
import {useNavigation, useRoute} from '@react-navigation/native';
import {clearTechCart} from '../../state-management/technicianSlice';
import THEMECOLOR from '../../utilities/color';
import useBackHandler from '../../utilities/useBackHandler';
import phonePePaymentSDK from 'react-native-phonepe-pg';
// import { encode as b64encode } from 'base-64';
// import sha256 from 'crypto-js/sha256';
import {SafeAreaView} from 'react-native-safe-area-context';

export default function OrderSummary() {
  useBackHandler();
  const navigation = useNavigation();
  const route = useRoute();
  const {imagedata} = route.params;

  const {userDataFromContext} = useUserContext();
  const {addressDataContext} = useAddressContext();
  const cart = useSelector(state => state.cart);
  const serviceCart = useSelector(state => state.serviceCart);
  const techCart = useSelector(state => state.technicianCart);
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [region, setRegion] = useState({
    latitude: 12.900724675418454,
    longitude: 77.52341310849678,
    latitudeDelta: 0.005,
    longitudeDelta: 0.005,
  });
  const [markerPosition, setMarkerPosition] = useState(null);
  const [vendorMessage, setVendorMessgae] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const inFlightRef = useRef(false); // blocks double-submissions
  const navigatedRef = useRef(false); // blocks double-navigation
  const [loadingStage, setLoadingStage] = useState(null); // null | 'INIT' | 'OPENING_GATEWAY'

  useEffect(() => {
    if (addressDataContext) {
      setRegion({
        latitude: addressDataContext.latitude,
        longitude: addressDataContext.longitude,
        latitudeDelta: addressDataContext.latitudeDelta,
        longitudeDelta: addressDataContext.longitudeDelta,
      });

      setMarkerPosition({
        latitude: addressDataContext.latitude,
        longitude: addressDataContext.longitude,
      });
    }
  }, [addressDataContext]);

  function openLink() {
    const lat = addressDataContext.latitude;
    const lng = addressDataContext.longitude;

    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    Linking.openURL(url).catch(err => console.error('Error opening map:', err));
  }
  console.log('imagedata', imagedata);

  const showPopup = () => {
    setIsModalVisible(true);
  };

  const calculateTax = imagedata?.gst / 2;

  const proceedToPay = async () => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('product_data', JSON.stringify(cart));
      formData.append('service_data', JSON.stringify(serviceCart));
      formData.append('tech_data', JSON.stringify(techCart));
      formData.append('receiver_mobilenumber', imagedata?.receivernumber);
      formData.append('receiver_name', imagedata?.receivername);
      formData.append('event_location', imagedata?.eventaddress);
      formData.append('location_lat', addressDataContext.latitude);
      formData.append('location_long', addressDataContext.longitude);
      formData.append('venue_name', imagedata?.eventvenue);
      formData.append('setup_date', imagedata?.setupDate);
      formData.append('setup_start_date', imagedata?.setupStartDate);
      formData.append('setup_end_date', imagedata?.setupEndDate);
      formData.append('rehearsal_start_time', imagedata?.rehearsalStartTime);
      formData.append('rehearsal_end_time', imagedata?.rehearsalEndTime);
      formData.append('rehearsal_date', imagedata?.rehearsalDate);
      formData.append('setup_start_time', imagedata?.selectSetupStartTime);
      formData.append('setup_end_time', imagedata?.selectSetupEndTime);
      formData.append('event_start_time', imagedata?.eventStartTime);
      formData.append('event_end_time', imagedata?.eventEndTime);
      formData.append('base_amount', imagedata?.total);
      formData.append('gst_applied_value', imagedata?.gst);
      formData.append('cart_total', imagedata?.cartTotal);
      formData.append('tds_deduction', imagedata?.tdsDeduction);
      formData.append(
        'amount_after_deduction',
        imagedata?.amountAfterTDSDeduction,
      );
      formData.append('paid_amount', imagedata?.grandTotal.toFixed(2));
      formData.append('event_name', imagedata?.eventname);
      formData.append('event_date', imagedata?.eventDate);
      formData.append('event_start_date', imagedata?.eventStartDate);
      formData.append('event_end_date', imagedata?.eventEndDate);
      formData.append('number_of_days', imagedata?.numberOfDays);
      if (imagedata?.gatePassImage) {
        formData.append('upload_gatepass', {
          uri: imagedata?.gatePassImage,
          name: imagedata?.gatePassImage.name || 'gatepass.jpg',
          type: imagedata?.gatePassImage.type || 'image/jpeg',
        });
      }

      if (imagedata?.invitationImage) {
        formData.append('upload_invitation', {
          uri: imagedata?.invitationImage,
          name: imagedata?.invitationImage.name || 'invitation.jpg',
          type: imagedata?.invitationImage.type || 'image/jpeg',
        });
      }

      formData.append('payment_method', 'offline');
      formData.append('payment_status', 'success');
      formData.append('order_status', 'Order Placed');
      formData.append('user_id', userDataFromContext?._id);
      formData.append('user_name', userDataFromContext?.username);
      formData.append('user_mailid', userDataFromContext?.email);
      formData.append('ordered_date', moment(new Date()).format('lll'));
      formData.append('vendors_message', vendorMessage);

      formData.append('booking_from', 'app');

      const config = {
        url: apiUrl.CREATE_ORDER,
        method: 'post',
        baseURL: apiUrl.BASEURL,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        data: formData,
      };
      const response = await axios(config);
      if (response.status === 200) {
        setIsModalVisible(false);
        // navigation.navigate('OrderSuccess');
        // dispatch(clearCart());
        // dispatch(clearServiceCart());
        // dispatch(clearTechCart());
      }
    } catch (error) {
      if (error.response) {
        console.log('Error Response Data:', error.response.data);
        console.log('Error Response Status:', error.response.status);
        console.log('Error Response Headers:', error.response.headers);
      } else if (error.request) {
        console.log('Error Request:', error.request._response);
      } else {
        console.log('Error Message:', error.message);
      }
      console.log('Config:', error.config);
    } finally {
      setIsLoading(false);
    }
  };

  const proceedToCallOrderAPI = async (
    merchantTransactionId,
    transactionId,
  ) => {
    if (navigatedRef.current) return; // hard stop if we've already finished once
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('product_data', JSON.stringify(cart));
      formData.append('service_data', JSON.stringify(serviceCart));
      formData.append('tech_data', JSON.stringify(techCart));
      formData.append('receiver_mobilenumber', imagedata?.receivernumber);
      formData.append('receiver_name', imagedata?.receivername);
      formData.append('event_location', imagedata?.eventaddress);
      formData.append('location_lat', addressDataContext.latitude);
      formData.append('location_long', addressDataContext.longitude);
      formData.append('venue_name', imagedata?.eventvenue);
      formData.append('setup_date', imagedata?.setupDate);
      formData.append('setup_start_date', imagedata?.setupStartDate);
      formData.append('setup_end_date', imagedata?.setupEndDate);
      formData.append('rehearsal_start_time', imagedata?.rehearsalStartTime);
      formData.append('rehearsal_end_time', imagedata?.rehearsalEndTime);
      formData.append('rehearsal_date', imagedata?.rehearsalDate);
      formData.append('setup_start_time', imagedata?.selectSetupStartTime);
      formData.append('setup_end_time', imagedata?.selectSetupEndTime);
      formData.append('event_start_time', imagedata?.eventStartTime);
      formData.append('event_end_time', imagedata?.eventEndTime);
      formData.append('base_amount', imagedata?.total);
      formData.append('gst_applied_value', imagedata?.gst);
      formData.append('cart_total', imagedata?.cartTotal);
      formData.append('tds_deduction', imagedata?.tdsDeduction);
      formData.append(
        'amount_after_deduction',
        imagedata?.amountAfterTDSDeduction,
      );
      formData.append('paid_amount', imagedata?.grandTotal.toFixed(2));
      formData.append('event_name', imagedata?.eventname);
      formData.append('event_date', imagedata?.eventDate);
      formData.append('event_start_date', imagedata?.eventStartDate);
      formData.append('event_end_date', imagedata?.eventEndDate);
      formData.append('number_of_days', imagedata?.numberOfDays);
      if (imagedata?.gatePassImage) {
        formData.append('upload_gatepass', {
          uri: imagedata?.gatePassImage,
          name: imagedata?.gatePassImage.name || 'gatepass.jpg',
          type: imagedata?.gatePassImage.type || 'image/jpeg',
        });
      }
      if (imagedata?.invitationImage) {
        formData.append('upload_invitation', {
          uri: imagedata?.invitationImage,
          name: imagedata?.invitationImage.name || 'invitation.jpg',
          type: imagedata?.invitationImage.type || 'image/jpeg',
        });
      }
      formData.append('payment_method', 'online'); // Set to online for PhonePe payments
      formData.append('payment_status', 'success');
      formData.append('order_status', 'Order Placed');
      formData.append('user_id', userDataFromContext?._id);
      formData.append('user_name', userDataFromContext?.username);
      formData.append('user_mobile_number', userDataFromContext?.mobilenumber);
      formData.append('user_mailid', userDataFromContext?.email);
      // formData.append('ordered_date', moment(new Date()).format('lll'));
      formData.append('vendors_message', vendorMessage);
      formData.append('booking_from', 'app');
      formData.append('transaction_id', transactionId);
      formData.append('merchant_transaction_id', merchantTransactionId);

      const config = {
        url: apiUrl.CREATE_ORDER,
        method: 'post',
        baseURL: apiUrl.BASEURL,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        data: formData,
      };

      const response = await axios(config);
      if (response.status === 200) {
        setIsModalVisible(false);
        dispatch(clearCart());
        dispatch(clearServiceCart());
        dispatch(clearTechCart());
        navigation.replace('OrderSuccess');
        navigatedRef.current = true; // mark that we've finished successfully
      }
    } catch (error) {
      if (error.response) {
        console.log('Error Response Data:', error.response.data);
        console.log('Error Response Status:', error.response.status);
        console.log('Error Response Headers:', error.response.headers);
      } else if (error.request) {
        console.log('Error Request:', error.request._response);
      } else {
        console.log('Error Message:', error.message);
      }
      console.log('Config:', error.config);
      Alert.alert('Error', 'Failed to submit order. Please try again.');
    }
    // finally {
    //   setIsLoading(false);
    // }
  };

  const submitToPay = async () => {
    if (inFlightRef.current) return; // prevent accidental double taps / re-entry
    inFlightRef.current = true;

    setIsModalVisible(false);
    setIsLoading(true);
    setLoadingStage('INIT');
    try {
      const environmentForSDK = 'PRODUCTION';
      const merchantId = 'M22E0HWMLLIYY';
      const appId = null;
      const enableLogging = true;
      // Step 1: Call backend to initiate payment
      const paymentResponse = await axios.post(
        `${apiUrl.BASEURL}/payment/initiate-payment`,
        {
          userId: userDataFromContext._id,
          // amount: 100,
          amount: imagedata?.grandTotal * 100, // Send amount in rupees
          mobileNumber: userDataFromContext.mobilenumber,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      if (!paymentResponse.data.success) {
        throw new Error(
          paymentResponse.data.message || 'Payment initiation failed',
        );
      }

      const {paymentUrl, merchantTransactionId, base64, sha256encode} =
        paymentResponse.data;

      // Step 2: Initialize PhonePe SDK
      const initResult = await phonePePaymentSDK.init(
        environmentForSDK,
        merchantId,
        appId,
        enableLogging,
      );
      console.log('SDK Initialized:', initResult);
      setLoadingStage('OPENING_GATEWAY');

      // Step 3: Start PhonePe transaction
      const transactionResult = await phonePePaymentSDK.startTransaction(
        base64,
        sha256encode,
        null,
        null,
      );
      console.log('Transaction Result:', transactionResult);

      if (transactionResult.status === 'SUCCESS') {
        // Step 4: Check transaction status with backend
        const statusResponse = await axios.get(
          `${apiUrl.BASEURL}/payment/status/${merchantId}/${merchantTransactionId}/${userDataFromContext._id}`,
          {
            headers: {
              'Content-Type': 'application/json',
            },
          },
        );
        if (
          statusResponse.data.success &&
          statusResponse.data.responseData &&
          statusResponse.data.responseData.code === 'PAYMENT_SUCCESS' &&
          statusResponse.data.responseData.data
        ) {
          const transactionId =
            statusResponse.data.responseData.data.transactionId;
          if (!transactionId) {
            console.error('Transaction ID is undefined or missing');
            Alert.alert(
              'Error',
              'Transaction ID is missing. Please try again.',
            );
            return;
          }
          await proceedToCallOrderAPI(merchantTransactionId, transactionId);
        } else {
          console.log('Payment Verification Failed:', statusResponse.data);

          Alert.alert(
            'Payment Failed',
            'The payment was not successful. Please try again.',
            [
              {
                text: 'OK',
                onPress: () => setIsLoading(false), // stop loader only after alert dismiss
              },
            ],
            {cancelable: false},
          );
        }
      } else if (transactionResult.status === 'FAILURE') {
        // Payment was cancelled by user
        setIsLoading(false);
        navigation.replace('PaymentCancelled'); // ← Change this to your cancellation screen
        inFlightRef.current = false; // Reset the flag if needed
      } else {
        setIsLoading(false);
        console.log('Transaction Failed:', transactionResult);
        Alert.alert(
          'Transaction Failed',
          'The payment process was interrupted. Please try again.',
          [
            {
              text: 'OK',
              onPress: () => setIsLoading(false), // stop loader only after alert dismiss
            },
          ],
          {cancelable: false},
        );
        inFlightRef.current = false;
      }
    } catch (error) {
      console.error('Transaction Error:', error);
      Alert.alert(
        'Error',
        'An error occurred during the payment process. Please try again.',
        [
          {
            text: 'OK',
            onPress: () => setIsLoading(false), // stop loader only after alert dismiss
          },
        ],
        {cancelable: false},
      );
    }
    // finally {
    //   setIsLoading(false);
    // }
  };

  return (
    <SafeAreaView style={{backgroundColor: 'white', height: '100%'}}>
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
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}>
          <TouchableOpacity
            style={{marginRight: 25}}
            onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={23} color="black" />
          </TouchableOpacity>

          <Text
            style={{
              fontFamily: 'Montserrat-SemiBold',
              fontSize: 17,
              color: 'black',
            }}>
            Order Summary
          </Text>
        </View>
      </View>
      <ScrollView>
        <View style={{marginTop: 25}}>
          <View style={{paddingHorizontal: 15, paddingBottom: 15}}>
            <View>
              {cart.map((item, index) => (
                <View
                  key={index}
                  style={{
                    flexDirection: 'row',
                    flex: 1,
                    marginBottom: 10,
                    alignItems: 'center',
                  }}>
                  <View style={{flex: 0.3}}>
                    <Image
                      style={{
                        width: 60,
                        height: 60,
                        // alignSelf: 'center',
                        borderRadius: 10,
                      }}
                      source={{
                        uri: item.imageUrl,
                      }}
                      resizeMode="stretch"
                    />
                  </View>
                  <View style={{flex: 0.3}}>
                    <Text
                      style={{
                        color: '#3c4145',
                        fontSize: 13,
                        fontFamily: 'Montserrat-Medium',
                        textAlign: 'left',
                      }}>
                      {item.productName}
                    </Text>
                  </View>
                  <View style={{flex: 0.1}}>
                    <Text
                      style={{
                        color: '#3c4145',
                        fontSize: 13,
                        textAlign: 'right',
                        fontFamily: 'Montserrat-Medium',
                      }}>
                      X{item.quantity}
                    </Text>
                  </View>
                  <View style={{flex: 0.3}}>
                    <Text
                      style={{
                        color: '#3c4145',
                        fontSize: 13,
                        textAlign: 'right',
                        fontFamily: 'Montserrat-SemiBold',
                      }}>
                      ₹{item.totalPrice}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
            <View>
              {serviceCart.map((item, index) => (
                <View
                  key={index}
                  style={{
                    flexDirection: 'row',
                    flex: 1,
                    marginBottom: 10,
                    alignItems: 'center',
                  }}>
                  <View style={{flex: 0.3}}>
                    <Image
                      style={{
                        width: 60,
                        height: 60,
                        // alignSelf: 'center',
                        borderRadius: 10,
                      }}
                      source={{
                        uri: item.imageUrl,
                      }}
                      resizeMode="stretch"
                    />
                  </View>
                  <View style={{flex: 0.3}}>
                    <Text
                      style={{
                        color: '#3c4145',
                        fontSize: 13,
                        fontFamily: 'Montserrat-Medium',
                        textAlign: 'left',
                      }}>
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
                            fontFamily: 'Montserrat-Medium',
                          }}>
                          {addon.service_name} - ₹{addon.price}
                        </Text>
                      ))}
                  </View>
                  <View style={{flex: 0.1}}>
                    <Text
                      style={{
                        color: '#3c4145',
                        fontSize: 13,
                        textAlign: 'right',
                        fontFamily: 'Montserrat-Medium',
                      }}>
                      X{item.quantity}
                    </Text>
                  </View>
                  <View style={{flex: 0.3}}>
                    <Text
                      style={{
                        color: '#3c4145',
                        fontSize: 13,
                        textAlign: 'right',
                        fontFamily: 'Montserrat-SemiBold',
                      }}>
                      ₹{item.totalPrice}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
            <View>
              {techCart.map((item, index) => (
                <View
                  key={index}
                  style={{
                    flexDirection: 'row',
                    flex: 1,
                    marginBottom: 10,
                    alignItems: 'center',
                  }}>
                  <View style={{flex: 0.3}}>
                    <Image
                      style={{
                        width: 60,
                        height: 60,
                        // alignSelf: 'center',
                        borderRadius: 10,
                      }}
                      source={require('../../../assets/UserProfile.png')}
                      resizeMode="stretch"
                    />
                  </View>
                  <View style={{flex: 0.3}}>
                    <Text
                      style={{
                        color: '#3c4145',
                        fontSize: 13,
                        fontFamily: 'Montserrat-Medium',
                        textAlign: 'left',
                      }}>
                      {item.service_name}
                    </Text>
                  </View>
                  <View style={{flex: 0.1}}>
                    <Text
                      style={{
                        color: '#3c4145',
                        fontSize: 13,
                        textAlign: 'right',

                        fontFamily: 'Montserrat-Medium',
                      }}>
                      X{item.quantity}
                    </Text>
                  </View>
                  <View style={{flex: 0.3}}>
                    <Text
                      style={{
                        color: '#3c4145',
                        fontSize: 13,
                        textAlign: 'right',
                        fontFamily: 'Montserrat-SemiBold',
                      }}>
                      ₹{item.totalPrice}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
          <View
            style={{
              borderWidth: 1,
              borderColor: '#e2e2e2',
              borderStyle: 'dashed',
              marginBottom: 15,
            }}></View>
          <View style={{padding: 15}}>
            <View style={{flexDirection: 'row', flex: 1, marginBottom: 10}}>
              <View style={{flex: 0.6}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'left',
                    fontFamily: 'Montserrat-Medium',
                  }}>
                  Total
                </Text>
              </View>

              <View style={{flex: 0.4}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'right',

                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  <MaterialIcons
                    name="currency-rupee"
                    // size={13}
                    color="#3c4145"
                  />
                  {imagedata.cartTotal?.toFixed(2)}
                </Text>
              </View>
            </View>
            <View style={{flexDirection: 'row', flex: 1, marginBottom: 10}}>
              <View style={{flex: 0.6}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'left',
                    // letterSpacing: 1,
                    fontFamily: 'Montserrat-Medium',
                  }}>
                  Event Days
                </Text>
              </View>

              <View style={{flex: 0.4}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'right',
                    // letterSpacing: 1,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  {imagedata?.numberOfDays} Day
                </Text>
              </View>
            </View>
            <View
              style={{
                borderColor: 'black',
                borderWidth: 0.3,
                marginVertical: 15,
                borderStyle: 'dashed',
              }}></View>
            <View style={{flexDirection: 'row', flex: 1, marginBottom: 10}}>
              <View style={{flex: 0.6}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'left',
                    // letterSpacing: 1,
                    fontFamily: 'Montserrat-Medium',
                  }}>
                  Base Amount
                </Text>
              </View>

              <View style={{flex: 0.4}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'right',
                    // letterSpacing: 1,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  <MaterialIcons
                    name="currency-rupee"
                    // size={13}
                    color="#3c4145"
                  />
                  {imagedata?.total.toFixed(2)}
                </Text>
              </View>
            </View>
            {userDataFromContext?.company_profile[0]?.company_type !==
              'Others' && (
              <View style={{flexDirection: 'row', flex: 1, marginBottom: 10}}>
                <View style={{flex: 0.6}}>
                  <Text
                    style={{
                      color: '#3c4145',
                      fontSize: 13,
                      textAlign: 'left',
                      // letterSpacing: 1,
                      fontFamily: 'Montserrat-Medium',
                    }}>
                    TDS Charges (2%)
                  </Text>
                </View>

                <View style={{flex: 0.4}}>
                  <Text
                    style={{
                      color: '#3c4145',
                      fontSize: 13,
                      textAlign: 'right',
                      // letterSpacing: 1,
                      fontFamily: 'Montserrat-SemiBold',
                    }}>
                    <MaterialIcons
                      name="currency-rupee"
                      // size={13}
                      color="#3c4145"
                    />
                    {imagedata?.tdsDeduction.toFixed(2)}
                  </Text>
                </View>
              </View>
            )}
            {userDataFromContext?.company_profile[0]?.company_type !==
              'Others' && (
              <View style={{flexDirection: 'row', flex: 1, marginBottom: 10}}>
                <View style={{flex: 0.6}}>
                  <Text
                    style={{
                      color: '#3c4145',
                      fontSize: 13,
                      textAlign: 'left',
                      fontFamily: 'Montserrat-Medium',
                    }}>
                    Amount After TDS Deduction
                  </Text>
                </View>

                <View style={{flex: 0.4}}>
                  <Text
                    style={{
                      color: '#3c4145',
                      fontSize: 13,
                      textAlign: 'right',
                      // letterSpacing: 1,
                      fontFamily: 'Montserrat-SemiBold',
                    }}>
                    <MaterialIcons
                      name="currency-rupee"
                      // size={13}
                      color="#3c4145"
                    />
                    {imagedata?.amountAfterTDSDeduction.toFixed(2)}
                  </Text>
                </View>
              </View>
            )}
            {/* <View style={{ flex: 0.6 }}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'left',
                    // letterSpacing: 1,
                    fontFamily: 'Montserrat-Medium',
                  }}>
                  Total GST (18%)
                </Text>
                <Text
                  style={{
                    color: 'black',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 11,
                  }}>
                  (CGST+SGST)
                </Text>
              </View>
                   <View style={{ flex: 0.4 }}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'right',
                    // letterSpacing: 1,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  <MaterialIcons
                    name="currency-rupee"
                    // size={13}
                    color="#3c4145"
                  />
                  {imagedata?.gst.toFixed(2)}
                </Text>
              </View> */}

            <View style={{flexDirection: 'row', flex: 1, marginBottom: 10}}>
              <View style={{flex: 0.6}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'left',
                    fontFamily: 'Montserrat-Medium',
                  }}>
                  CGST (9%)
                </Text>
              </View>

              <View style={{flex: 0.4}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'right',
                    // letterSpacing: 1,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  <MaterialIcons
                    name="currency-rupee"
                    // size={13}
                    color="#3c4145"
                  />
                  {calculateTax?.toFixed(2)}
                </Text>
              </View>
            </View>
            <View style={{flexDirection: 'row', flex: 1, marginBottom: 10}}>
              <View style={{flex: 0.6}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'left',
                    fontFamily: 'Montserrat-Medium',
                  }}>
                  SGST (9%)
                </Text>
              </View>

              <View style={{flex: 0.4}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 13,
                    textAlign: 'right',
                    // letterSpacing: 1,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  <MaterialIcons
                    name="currency-rupee"
                    // size={13}
                    color="#3c4145"
                  />
                  {calculateTax?.toFixed(2)}
                </Text>
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                flex: 1,
                marginBottom: 10,
                alignItems: 'center',
              }}>
              <View style={{flex: 0.6}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 15,
                    textAlign: 'left',
                    // letterSpacing: 1,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  Grand Total
                </Text>
                {userDataFromContext?.company_profile[0]?.company_type !==
                  'Others' && (
                  <Text
                    style={{
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      fontSize: 11,
                    }}>
                    (GST and TDS Deduction)
                  </Text>
                )}
              </View>

              <View style={{flex: 0.4}}>
                <Text
                  style={{
                    color: '#3c4145',
                    fontSize: 15,
                    textAlign: 'right',
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  <MaterialIcons
                    name="currency-rupee"
                    // size={13}
                    color="#3c4145"
                  />
                  {imagedata?.grandTotal?.toFixed(2)}
                  {/* {total}.00 */}
                </Text>
              </View>
            </View>
          </View>
          <View
            style={{
              borderWidth: 1,
              borderColor: '#e2e2e2',
              borderStyle: 'dashed',
              marginBottom: 15,
            }}></View>
          <View style={{padding: 15}}>
            <Text
              style={{
                color: 'Black',
                fontSize: 15,
                textAlign: 'left',
                marginBottom: 10,
                fontFamily: 'Montserrat-SemiBold',
              }}>
              Event Details{' '}
            </Text>

            {/* <MapView
              style={{
                width: '100%',
                height: 200,
              }}
              region={region}
              showsUserLocation>
              {markerPosition && (
                <Marker coordinate={markerPosition} title="Selected Location" />
              )}
            </MapView> */}

            <Text
              style={{
                color: 'black',
                fontSize: 14,
                marginVertical: 5,
                textAlign: 'left',
                fontFamily: 'Montserrat-SemiBold',
              }}>
              Event Name
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',

                fontFamily: 'Montserrat-Medium',
              }}>
              {imagedata?.eventname}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 14,
                marginTop: 5,
                fontFamily: 'Montserrat-SemiBold',
              }}>
              Venue Location
            </Text>
            <TouchableOpacity onPress={openLink}>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  marginVertical: 5,
                  fontFamily: 'Montserrat-Medium',
                }}>
                {imagedata?.eventvenue}
              </Text>
              <Text
                style={{
                  color: '#007bff',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                }}>
                {/* <Ionicons name="location-sharp" color="#6e7a83" size={18} /> */}
                {imagedata?.eventaddress}
              </Text>
            </TouchableOpacity>
            <Text
              style={{
                color: 'black',
                fontSize: 14,
                marginTop: 5,
                fontFamily: 'Montserrat-SemiBold',
              }}>
              Date & Timings
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Event Start Date: {imagedata?.eventStartDate}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Event Start Date: {imagedata?.eventEndDate}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Event Main Date: {imagedata?.eventDate}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Event Start Time: {imagedata?.eventStartTime}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Event End Time: {imagedata?.eventEndTime}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Setup Start Date: {imagedata?.setupStartDate}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Setup End Date: {imagedata?.setupEndDate}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Setup Start Time: {imagedata?.selectSetupStartTime}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Setup End Time: {imagedata?.selectSetupEndTime}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Rehearsal Date: {imagedata?.rehearsalDate}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Rehearsal Start Time: {imagedata?.rehearsalStartTime}
            </Text>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Rehearsal End Time: {imagedata?.rehearsalEndTime}
            </Text>
            {/* <Text
              style={{
                color: 'black',
                fontSize: 13,
                textAlign: 'left',
                 marginVertical: 5,
                fontFamily: 'Montserrat-Medium',
              }}>
              Setup Time: {imagedata?.selectSetupStartTime} to{' '}
              {imagedata?.selectSetupEndTime}
            </Text> */}
            <Text
              style={{
                color: 'black',
                fontSize: 14,
                marginTop: 10,
                fontFamily: 'Montserrat-SemiBold',
              }}>
              Receiver Details
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 6,
              }}>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                }}>
                <FontAwesome5 name="user-tie" color="black" size={13} />{' '}
                {imagedata?.receivername}
              </Text>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                  marginTop: 5,
                  marginLeft: 10,
                }}>
                <Ionicons name="call" color="black" size={13} /> +91-
                {imagedata?.receivernumber}
              </Text>
            </View>

            <View style={{flexDirection: 'row', marginTop: 10}}>
              {imagedata?.gatePassImage && (
                <View style={{width: 100, height: 100, marginRight: 10}}>
                  <Image
                    source={{uri: imagedata?.gatePassImage}}
                    style={{width: '100%', height: 100, resizeMode: 'contain'}}
                  />
                </View>
              )}
              {imagedata?.invitationImage && (
                <View style={{width: 100, height: 100}}>
                  <Image
                    source={
                      {uri: imagedata?.invitationImage}
                      // : require('../../../assets/default-fallback-image.png') // Local fallback image
                    }
                    style={{width: '100%', height: 100, resizeMode: 'contain'}}
                  />
                </View>
              )}
            </View>
            <View style={{marginTop: 5}}>
              <Text
                style={{
                  color: '#7460e4',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                  marginTop: 6,
                }}>
                Enter your message to vendor's (Optional)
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
                placeholder="Start write..."
                multiline
                numberOfLines={4}
                // maxLength={40}
                value={vendorMessage}
                onChangeText={message => setVendorMessgae(message)}
              />
            </View>
          </View>
        </View>
        <TouchableOpacity
          style={{
            marginTop: 20,
            backgroundColor: THEMECOLOR.mainColor,
            padding: 15,
            borderRadius: 5,
            marginBottom: 20,
            marginHorizontal: 50,
            elevation: 1,
          }}
          onPress={showPopup}>
          <Text
            style={{
              color: 'white',
              textAlign: 'center',
              fontSize: 15,
              fontFamily: 'Montserrat-SemiBold',
              // letterSpacing: 1,
            }}>
            Proceed to Pay ₹{imagedata?.grandTotal?.toFixed(2)}
          </Text>
        </TouchableOpacity>
        <View
          style={{
            position: 'relative',
            bottom: 0,
            width: '100%',
            padding: 15,
          }}>
          <View style={{flexDirection: 'row', flex: 1, alignItems: 'center'}}>
            <View style={{flex: 0.8}}>
              <Text
                style={{
                  color: 'black',
                  fontFamily: 'Montserrat-Medium',
                  fontSize: 13,
                  // letterSpacing: 1,
                }}>
                Safe, easy and secure Payments
              </Text>
            </View>
            <View style={{flex: 0.2}}>
              <Image
                source={require('../../../assets/icons8-magnetic-card-48.png')}
                style={{width: 55, height: 55}}
              />
            </View>
          </View>
        </View>
      </ScrollView>
      <Modal visible={isModalVisible}>
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            marginBottom: 5,
          }}>
          <AntDesign
            onPress={() => setIsModalVisible(false)}
            name="closecircle"
            color="white"
            size={23}
          />
        </TouchableOpacity>
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'white',
            borderRadius: 5,
            paddingVertical: 10,
            marginHorizontal: 10,
            paddingHorizontal: 20,
          }}>
          <Text
            style={{
              fontSize: 20,
              fontFamily: 'Montserrat-SemiBold',
              color: 'black',
              marginTop: 10,
              marginBottom: 10,
            }}>
            Setup & Rehearsal
          </Text>
          <Text
            style={{
              fontSize: 13,
              fontFamily: 'Montserrat-Medium',
              color: 'black',
              textAlign: 'center',
              marginBottom: 20,
            }}>
            Please ensure the selected date's are correct. Otherwise you may
            modify the date if needed.
            {/* Please ensure the selected date ({imagedata?.eventDate}) is correct.
            Otherwise you may modify the date if needed. */}
          </Text>
          <View style={{flexDirection: 'row', justifyContent: 'space-evenly'}}>
            {!isLoading ? (
              <TouchableOpacity
                style={{
                  marginHorizontal: 5,
                  marginVertical: 10,
                }}
                onPress={isLoading ? null : () => navigation.goBack()}>
                <Text
                  style={{
                    fontSize: 15,
                    fontFamily: 'Montserrat-SemiBold',
                    color: 'black',
                    backgroundColor: '#f0f0f0',
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                    borderRadius: 5,
                  }}>
                  Modify
                </Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              style={{
                marginHorizontal: 5,
                marginVertical: 10,
                backgroundColor: THEMECOLOR.mainColor,
                paddingHorizontal: 20,
                paddingVertical: 10,
                borderRadius: 5,
              }}
              // onPress={isLoading ? null : proceedToPay} // just api
              onPress={isLoading ? null : submitToPay} // phonepe payment
              disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color="white" size={'small'} />
              ) : (
                <Text
                  style={{
                    fontSize: 15,
                    fontFamily: 'Montserrat-SemiBold',
                    color: 'white',
                  }}>
                  Yes! Confirm
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal visible={!!loadingStage} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.45)',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <ActivityIndicator size="large" color={THEMECOLOR.mainColor} />
          <Text
            style={{
              marginTop: 12,
              color: '#fff',
              fontFamily: 'Montserrat-SemiBold',
            }}>
            {loadingStage === 'INIT'
              ? 'Preparing secure payment…'
              : 'Opening PhonePe…'}
          </Text>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
