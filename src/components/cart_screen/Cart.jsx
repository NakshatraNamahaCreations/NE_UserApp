import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity, 
  Dimensions,
  TextInput,
  StyleSheet,
  TouchableWithoutFeedback,
  Alert, 
  StatusBar,
} from 'react-native';

import React, { useEffect, useRef, useState } from 'react';
import { Modal } from 'react-native-paper';
import withBackgroundColor from './withBackgroundColor';
import CartHeader from './CartHeader';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Checkbox } from 'react-native-paper';
import moment from 'moment';
import Feather from 'react-native-vector-icons/Feather';
import * as ImagePicker from 'react-native-image-picker';
import ImageResizer from 'react-native-image-resizer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';
import {
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
} from '../../state-management/cartSlice';
import {
  decrementServiceQuantity,
  incrementServiceQuantity,
  removeFromServiceCart,
} from '../../state-management/serviceCartSlice';
import { useNavigation } from '@react-navigation/native';
import { formatAmount } from '../../utilities/formatAmount';
// import {Calendar} from 'react-native-calendars';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { useUserContext } from '../../utilities/UserContext';
import { useAddressContext } from '../../utilities/AddressContext';
import { useDateContext } from '../../utilities/DateSelection';
import TermsNCondition from './TermsNCondition';
import { removeTechFromCart } from '../../state-management/technicianSlice';
import THEMECOLOR from '../../utilities/color';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context'; 
// import Toast from 'react-native-toast-message';

const CartHeaderWithBackground = withBackgroundColor(CartHeader, 'white');

export default function Cart() {
  useBackHandler();
  const scrollViewRef = useRef(null); // Create a ref for ScrollView

  // Function to scroll ScrollView to the top
  const scrollToTop = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: 0, animated: true });
    }
  };
  const navigation = useNavigation();
  const deviceWidth = Dimensions.get('window').width;
  const deviceHeight = Dimensions.get('window').height;
  // console.log('deviceHeight', deviceHeight);

  const { userDataFromContext } = useUserContext();
  const { addressDataContext } = useAddressContext();
  const { dateSelection } = useDateContext();
  console.log('date selection', dateSelection);
  console.log('userDataFromContext', userDataFromContext);
  const cart = useSelector(state => state.cart);
  const serviceCart = useSelector(state => state.serviceCart);
  const techCart = useSelector(state => state.technicianCart);

  const [showPolicy, setShowPolicy] = useState(false);
  const [checked, setChecked] = useState(false);
  const [invitationImage, setInvitationImage] = useState('');
  const [invitationFileName, setInvitationFileName] = useState('');
  const [eventname, setEventName] = useState('');
  const [eventVenue, setEventVenue] = useState('');
  const [eventSetupStart, setEventSetupStart] = useState(false);
  const [eventSetupEnd, setEventSetupEnd] = useState(false);
  const [selectSetupStart, setSetupStartTime] = useState('');
  const [selectSetupEnd, setSetupEndTime] = useState('');
  const [showEventTime, setShowEventTime] = useState(false);

  const [eventMainDate, setEventMainDate] = useState('');
  const [showMainDate, setShowMainDate] = useState(false);

  const [rehearsalStartTime, setRehearsalStartTime] = useState(null);
  const [showRehearsalStart, setShowRehearsalStart] = useState(false);

  const [rehearsalEndTime, setRehearsalEndTime] = useState(null);
  const [showRehearsalEnd, setShowRehearsalEnd] = useState(false);

  const [eventSetupStartDate, setEventSetupStartDate] = useState(false);
  const [eventSetupEndDate, setEventSetupEndDate] = useState(false);
  const [rehearsalDate, setRehearsalDate] = useState(false);
  const [selectSetupStartDate, setSelectSetupStartDate] = useState('');
  const [selectSetupEndDate, setSelectSetupEndDate] = useState('');
  const [selectRehearsalDate, setSelectRehearsalDate] = useState('');

  const [selectedEventTime, setSelectedEventTime] = useState(null);
  const [showEventEndTime, setShowEventEndTime] = useState(false);
  const [selectedEventEndTime, setSelectedEventEndTime] = useState(null);
  const [gatePassImage, setGatePassImage] = useState('');
  const [gatePassFileName, setGatePassFileName] = useState('');
  const [receivername, setreceivername] = useState('');
  const [receivernumber, setreceivernumber] = useState('');
  const [showTooltip, setShowTooltip] = useState(false);
  const [isEmpty, setIsEmpty] = useState(false);

  const dispatch = useDispatch();

  useEffect(() => {
    const totalItems =
      (cart?.length || 0) +
      (serviceCart?.length || 0) +
      (techCart?.length || 0);
    console.log('cart length:', cart.length);
    console.log('serviceCart length:', serviceCart.length);
    console.log('techCart length:', techCart.length);
    console.log('Total items:', totalItems);

    if (totalItems === 0) {
      setIsEmpty(true);
      console.log('No items in cart');
    } else {
      setIsEmpty(false);
    }
  }, [cart, serviceCart, techCart]);

  const totalCart =
    (cart?.length || 0) + (serviceCart?.length || 0) + (techCart?.length || 0);

  console.log('totalCart', totalCart);

  const openModal = () => setShowPolicy(true);
  const closeModal = () => setShowPolicy(false);
  const today = new Date();

  // ................setup dates................

  const handleSetupStart = () => setEventSetupStartDate(true);
  const handleSetupEnd = () => setEventSetupEndDate(true);
  const handleRehearsalDate = () => setRehearsalDate(true);

  const handleConfirmStart = date => {
    setSelectSetupStartDate(moment(date).format('DD-MM-YYYY'));
    setEventSetupStartDate(false);
  };
  const eventStartDateObj = moment(dateSelection.startDate, 'DD-MM-YYYY').toDate();
  const eventEndDateObj = moment(dateSelection.endDate, 'DD-MM-YYYY').toDate();

  const handleConfirmEnd = date => {
    setSelectSetupEndDate(moment(date).format('DD-MM-YYYY'));
    setEventSetupEndDate(false);
  };

  const handleConfirmRehearsal = date => {
    setSelectRehearsalDate(moment(date).format('DD-MM-YYYY'));
    setRehearsalDate(false);
  };

  const handleConfirmEventMainDate = date => {
    setEventMainDate(moment(date).format('DD-MM-YYYY'));
    setShowMainDate(false);
  };

  const hideSetupStartDatePicker = () => setEventSetupStartDate(false);
  const hideSetupEndDatePicker = () => setEventSetupEndDate(false);
  const hideRehearsalDatePicker = () => setRehearsalDate(false);

  // rehearsal start and end timing
  const handleConfirmRehearsalStartTiming = time => {
    // const formattedTime = time.toLocaleTimeString([], {
    //   hour: '2-digit',
    //   minute: '2-digit',
    // });
    setRehearsalStartTime(time);
    setShowRehearsalStart(false)
  };
  const handleConfirmRehearsalEndTiming = time => {
    setRehearsalEndTime(time);
    setShowRehearsalEnd(false)
  };

  // setup start timing.........................
  const showSetupStartPicker = () => {
    setEventSetupStart(true);
  };

  const hideSetupStartPicker = () => {
    setEventSetupStart(false);
  };

  const handleConfirm = time => {
    const formattedTime = time.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setSetupStartTime(formattedTime);
    hideSetupStartPicker();
  };
  // ..............................................
  // setup end timing
  const showSetupEndPicker = () => {
    // console.log('Open modal');
    setEventSetupEnd(true);
  };

  const hideSetupEndPicker = () => {
    setEventSetupEnd(false);
  };
  const handleSeutpEndConfirm = time => {
    const formattedTime = time.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setSetupEndTime(formattedTime);
    hideSetupEndPicker();
  };

  // .............................................
  // event start timing
  const openEventTimePicker = () => {
    setShowEventTime(true);
  };

  const hideEventDatePicker = () => {
    setShowEventTime(false);
  };

  const parseDMY = dmy => {
    const [day, month, year] = dmy.split('-');
    return new Date(`${year}-${month}-${day}T00:00:00`);
  };

  const handleConfirmEventTime = time => {
    const currentDate = new Date();

    // ✅ Convert "11-11-2025" → Date object
    const selectedDate = parseDMY(dateSelection.startDate);

    // ✅ Attach selected time to selected date
    const selectedDateTime = new Date(selectedDate);
    selectedDateTime.setHours(time.getHours());
    selectedDateTime.setMinutes(time.getMinutes());
    selectedDateTime.setSeconds(0);
    selectedDateTime.setMilliseconds(0);

    // ✅ Minimum allowed time (1 hour from now)
    const oneHourLater = new Date();
    oneHourLater.setHours(currentDate.getHours() + 1);

    // ✅ Detect if selected date = today
    const today = currentDate.toISOString().split('T')[0]; // yyyy-mm-dd
    const formattedSelected =
      `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;

    const isToday = formattedSelected === today;

    if (isToday && selectedDateTime < oneHourLater) {
      Alert.alert(
        'Invalid Time',
        'Please select a time at least 1 hour from now.',
        [
          {
            text: 'OK',
            onPress: () => setShowEventTime(false),
          },
        ]
      );
      return;
    }

    setSelectedEventTime(selectedDateTime);
    hideEventDatePicker();
  };

  console.log("selectedEventTime", selectedEventTime
    ? selectedEventTime.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    : 'Select Time');


  // .....
  // event end timing
  const openEventEndTimePicker = () => {
    setShowEventEndTime(true);
  };

  const hideEventEndTimePicker = () => {
    setShowEventEndTime(false);
  };


  const handleConfirmEventEndTime = (time) => {

    if (!selectedEventTime) {
      Alert.alert("Please select start time first");
      setShowEventEndTime(false);
      return;
    }

    const currentDate = new Date();

    // ✅ Convert date strings (DD-MM-YYYY) to Date objects
    const startDateObj = parseDMY(dateSelection.startDate);
    const endDateObj = parseDMY(dateSelection.endDate);

    // ✅ Build selected start date + time
    const startDateTime = new Date(startDateObj);
    startDateTime.setHours(selectedEventTime.getHours());
    startDateTime.setMinutes(selectedEventTime.getMinutes());
    startDateTime.setSeconds(0, 0);

    // ✅ Build selected end date + selected time
    const endDateTime = new Date(endDateObj);
    endDateTime.setHours(time.getHours());
    endDateTime.setMinutes(time.getMinutes());
    endDateTime.setSeconds(0, 0);

    // ✅ Check if event date is today (for preventing past times)
    const todayStr = currentDate.toISOString().split("T")[0];
    const startDateStr = `${startDateObj.getFullYear()}-${String(
      startDateObj.getMonth() + 1
    ).padStart(2, "0")}-${String(startDateObj.getDate()).padStart(2, "0")}`;

    const isToday = startDateStr === todayStr;

    const oneHourLater = new Date();
    oneHourLater.setHours(currentDate.getHours() + 1);
    oneHourLater.setMinutes(currentDate.getMinutes());
    oneHourLater.setSeconds(0, 0);

    // ✅ Restrict past times only when the END DATE is TODAY
    const endDateStr = `${endDateObj.getFullYear()}-${String(
      endDateObj.getMonth() + 1
    ).padStart(2, "0")}-${String(endDateObj.getDate()).padStart(2, "0")}`;

    const isEndToday = endDateStr === todayStr;

    if (isEndToday && endDateTime < oneHourLater) {
      Alert.alert(
        "Invalid Time",
        "Please select a time at least 1 hour from now.",
        [{ text: "OK", onPress: () => setShowEventEndTime(false) }]
      );
      return;
    }

    // ✅ IMPORTANT: Only compare times if start & end dates are SAME
    const isSameDay =
      startDateObj.getDate() === endDateObj.getDate() &&
      startDateObj.getMonth() === endDateObj.getMonth() &&
      startDateObj.getFullYear() === endDateObj.getFullYear();

    if (isSameDay && endDateTime <= startDateTime) {
      Alert.alert("Invalid Time", "End time must be after start time");
      setShowEventEndTime(false);
      return;
    }

    // ✅ All good
    setSelectedEventEndTime(endDateTime);
    setShowEventEndTime(false);
  };


  const resizeImage = async imageUri => {
    const resizedImage = await ImageResizer.createResizedImage(
      imageUri,
      800,
      600,
      'JPEG',
      80,
      0,
    );

    return resizedImage.uri;
  };

  console.log('serviceCart', serviceCart);

  const uploadInvitation = () => {
    ImagePicker.launchImageLibrary({ noData: true }, async response => {
      if (response.assets) {
        // console.log('Gellery image:', response);
        const fileNAME = response.assets[0].fileName;
        const galleryPic = response.assets[0].uri;
        const resizedImageUri = await resizeImage(galleryPic);
        setInvitationImage(resizedImageUri);
        setInvitationFileName(fileNAME);
      }
    });
  };

  const uploadGatePass = () => {
    ImagePicker.launchImageLibrary({ noData: true }, async response => {
      if (response.assets) {
        // console.log('Gellery image:', response);
        const fileNAME = response.assets[0].fileName;
        const galleryPic = response.assets[0].uri;
        const resizedImageUri = await resizeImage(galleryPic);
        setGatePassImage(resizedImageUri);
        setGatePassFileName(fileNAME);
      }
    });
  };

  const calculateProductCarttotal = () => {
    return cart.reduce((acc, product) => acc + product.totalPrice, 0);
  };
  const calculateServiceCarttotal = () => {
    return serviceCart.reduce((acc, service) => acc + service.totalPrice, 0);
  };
  const calculateTechnicianCarttotal = () => {
    return techCart.reduce((acc, tech) => acc + tech.totalPrice, 0);
  };
  const calculateGST = item => {
    return item * 0.18; // GST at 18%
  };

  const productCartTotal = calculateProductCarttotal();
  const serviceCartTotal = calculateServiceCarttotal();
  const techCartTotal = calculateTechnicianCarttotal();
  // total card count
  const cartValue = productCartTotal + serviceCartTotal + techCartTotal;
  // base amount
  const total = cartValue * dateSelection.numberOfDays;
  //  tds deduction amount
  const tdsDeduction =
    userDataFromContext?.company_profile.length > 0 &&
      userDataFromContext?.company_profile[0]?.company_type === 'Self/Others'
      ? 0
      : (2 / 100) * total;

  const amountAfterTDSDeduction = total - tdsDeduction;

  // calculate gst  with tds amount
  const gst = calculateGST(amountAfterTDSDeduction);
  console.log("gst", gst);

  // final Amount
  const grandTotal = amountAfterTDSDeduction + gst;

  // const gst = calculateGST(total);
  const calculateTax = gst / 2;

  const toggleTooltip = () => {
    setShowTooltip(!showTooltip);
  };

  const closeTooltip = () => {
    if (showTooltip) {
      setShowTooltip(false);
    }
  };
  // console.log('rehearsalDate', selectRehearsalDate);

  const imagedata = {
    gatePassImage: gatePassImage,
    gatePassFileName: gatePassFileName,
    invitationImage: invitationImage,
    invitationFileName: invitationFileName,
    eventStartDate: dateSelection.startDate,
    eventEndDate: dateSelection.endDate,
    // eventDate: `${dateSelection.startDate} to ${dateSelection.endDate}`,
    eventDate: eventMainDate,
    numberOfDays: dateSelection.numberOfDays,
    // numberOfDays: dateSelection.datesCount,
    eventname: eventname,
    eventvenue: eventVenue,
    eventaddress: addressDataContext?.selected_region,
    setupDate: `${selectSetupStartDate} to ${selectSetupEndDate}`,
    setupStartDate: selectSetupStartDate,
    setupEndDate: selectSetupEndDate,
    rehearsalDate: selectRehearsalDate,
    rehearsalStartTime: rehearsalStartTime ? rehearsalStartTime.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
      : 'N/A',
    rehearsalEndTime: rehearsalEndTime ? rehearsalEndTime.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
      : 'N/A',
    selectSetupStartTime: selectSetupStart,
    selectSetupEndTime: selectSetupEnd,
    eventStartTime: selectedEventTime
      ? selectedEventTime.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
      : 'N/A',
    eventEndTime: selectedEventEndTime
      ? selectedEventEndTime.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
      : 'N/A',
    receivername: receivername,
    receivernumber: receivernumber,
    cartTotal: cartValue,
    tdsDeduction: tdsDeduction,
    amountAfterTDSDeduction: amountAfterTDSDeduction,
    total: total, //cart + number of days
    gst: gst,
    // subTotal: subTotal,
    grandTotal: grandTotal,
  };
  const asterisk = () => <Text style={{ color: '#f44336' }}>*</Text>;

  const agreeToTerms = () => {
    if (checked === false) {
      Alert.alert('Please agree to the terms and conditions');
    } else {
      setShowPolicy(false);
    }
  }; 

  const preceedCheckout = () => {    
    if (addressDataContext === null) { 
      return Alert.alert( 'Address is required') 
    }
    if (!eventVenue) {
      return Alert.alert('Event Venue Name is required');
    }
    if (!eventname) {
      return Alert.alert('Event Name is required');
    }
    if (!selectRehearsalDate) {
      return Alert.alert('Rehearsal Date is required');
    }
    if (!rehearsalStartTime) {
      return Alert.alert('Rehearsal Start time is required');
    }
    if (!rehearsalEndTime) {
      return Alert.alert('Rehearsal End time is required');
    }
    if (!eventMainDate) {
      return Alert.alert('Event main date is required');
    }

    if (!selectSetupStartDate) {
      return Alert.alert('Setup Start Date is required');
    }
    if (!selectSetupEndDate) {
      return Alert.alert('Setup End Date is required');
    }
    if (!selectSetupStart) {
      return Alert.alert('Setup Start Time is required');
    }
    if (!selectSetupEnd) {
      return Alert.alert('Setup End Time is required');
    }
    if (!selectedEventTime) {
      return Alert.alert('Event Start Time is required');
    }
    if (!selectedEventEndTime) {
      return Alert.alert('Event End Time is required');
    }
    if (!receivername) {
      return Alert.alert('Receiver Name is required');
    }
    if (!receivernumber) {
      return Alert.alert('Receiver Number is required');
    }
    if (!/^\d{10}$/.test(receivernumber)) {
      return Alert.alert('Mobile Number Should be 10 Digit');
    }
    if (!checked) {
      return Alert.alert('Please agree to the terms and conditions');
    } else {
      navigation.navigate('Order Summary', {
        imagedata: imagedata,
      });
    }
  };

  return (
    <SafeAreaView>
      <StatusBar backgroundColor="white" translucent barStyle="dark-content" />
      <CartHeaderWithBackground cartSize={totalCart} />
      {isEmpty ? (
        <View style={styles.emptyCart}>
          <Text style={styles.emptyCartText}>
            <AntDesign name="shoppingcart" size={25} color="#adadad" /> Your
            cart is empty
          </Text>
        </View>
      ) : (
        <>
          <ScrollView>
            <View style={{ marginBottom: 4 }}>
              {cart.map((item, index) => (
                <View key={index} style={styles.cartBox}>
                  <View style={styles.cartFlexItem}>
                    <View style={styles.cartFlexColumn1}>
                      {item.imageUrl && typeof item.imageUrl === 'string' && item.imageUrl.trim() !== '' ?
                        <Image
                          style={styles.itemImage}
                          source={{
                            uri: item.imageUrl.replace(/\\/g, '/'),
                          }}
                          resizeMode='stretch'
                        /> : <MaterialIcons name="hide-image" size={25} color="gray" />}
                    </View>

                    <View style={styles.cartFlexColumn2}>
                      <Text
                        style={styles.itemName}
                        numberOfLines={2}
                        ellipsizeMode="tail">
                        {item.productName}
                      </Text>

                      <View style={{ marginTop: 7 }}>
                        <Text style={styles.itemsPrices}>
                          ₹{formatAmount(item.totalPrice)}/day
                        </Text>
                      </View>
                      <View style={styles.actionFlex}>
                        <TouchableOpacity
                          onPress={() =>
                            dispatch(removeFromCart({ id: item.id }))
                          }>
                          <Text style={styles.deleteBtn}>Delete</Text>
                        </TouchableOpacity>
                        <View style={styles.actionBtn}>
                          <TouchableOpacity
                            onPress={() => {
                              if (item.quantity === 1) {
                                dispatch(removeFromCart({ id: item.id }));
                              } else {
                                dispatch(decrementQuantity({ id: item.id }));
                                // dispatch(updateQuantity({id: item.id, quantity: item.quantity - 1}))
                              }
                            }}
                            style={styles.decrementBtn}>
                            <AntDesign name="minus" size={17} color="#156651" />
                          </TouchableOpacity>
                          <View
                            style={{
                              marginLeft: 5,
                              marginRight: 5,
                            }}>
                            <Text
                              style={{
                                color: '#404040',
                                fontFamily: 'Montserrat-SemiBold',
                                fontSize: 13,
                              }}>
                              {item.quantity}
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={() =>
                              dispatch(incrementQuantity({ id: item.id }))
                            }
                            style={styles.incrementBtn}>
                            <AntDesign name="plus" size={17} color="#156651" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
              {serviceCart.map((item, index) => (
                <View key={index} style={styles.cartBox}>
                  <View style={styles.cartFlexItem}>
                    <View style={styles.cartFlexColumn1}>
                      {item.imageUrl && typeof item.imageUrl === 'string' && item.imageUrl.trim() !== '' ?
                        <Image
                          style={styles.itemImage}
                          source={{
                            uri: item.imageUrl.replace(/\\/g, '/'),
                          }}
                          resizeMode='stretch'
                        /> : <MaterialIcons name="hide-image" size={25} color="gray" />}
                    </View>

                    <View style={styles.cartFlexColumn2}>
                      <Text
                        style={styles.itemName}
                        numberOfLines={2}
                        ellipsizeMode="tail">
                        {item.productName}
                      </Text>
                      {item.addons?.length > 0 && (
                        <>
                          {item.addons?.map(add => (
                            <Text
                              index={add._id}
                              style={{
                                fontSize: 11,
                                color: 'black',
                                fontFamily: 'Montserrat-Medium',
                              }}
                              numberOfLines={1}
                              ellipsizeMode="tail">
                              {add.service_name},
                            </Text>
                          ))}
                        </>
                      )}

                      <View style={{ marginTop: 7 }}>
                        <Text style={styles.itemsPrices}>
                          ₹{formatAmount(item.totalPrice)}/day
                        </Text>
                      </View>
                      <View style={styles.actionFlex}>
                        <TouchableOpacity
                          onPress={() =>
                            dispatch(removeFromServiceCart({ id: item.id }))
                          }>
                          <Text style={styles.deleteBtn}>Delete</Text>
                        </TouchableOpacity>
                        <View style={styles.actionBtn}>
                          <TouchableOpacity
                            onPress={() => {
                              if (item.quantity === 1) {
                                dispatch(removeFromServiceCart({ id: item.id }));
                              } else {
                                dispatch(
                                  decrementServiceQuantity({ id: item.id }),
                                );
                              }
                            }}
                            style={styles.decrementBtn}>
                            <AntDesign name="minus" size={17} color="#156651" />
                          </TouchableOpacity>
                          <View
                            style={{
                              marginLeft: 5,
                              marginRight: 5,
                            }}>
                            <Text
                              style={{
                                color: '#404040',
                                fontFamily: 'Montserrat-SemiBold',
                                fontSize: 13,
                              }}>
                              {item.quantity}
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={() =>
                              dispatch(incrementServiceQuantity({ id: item.id }))
                            }
                            style={styles.incrementBtn}>
                            <AntDesign name="plus" size={17} color="#156651" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
              {techCart.map((item, index) => (
                <View key={index} style={styles.cartBox}>
                  <View style={styles.cartFlexItem}>
                    <View style={styles.cartFlexColumn1}>
                      <Image
                        style={styles.itemImage}
                        source={require('../../../assets/UserProfile.png')}
                        resizeMode='stretch'
                      />
                    </View>

                    <View style={styles.cartFlexColumn2}>
                      <Text
                        style={styles.itemName}
                        numberOfLines={2}
                        ellipsizeMode="tail">
                        {item.service_name}
                      </Text>

                      <View style={{ marginTop: 7 }}>
                        <Text style={styles.itemsPrices}>
                          ₹{formatAmount(item.totalPrice)}/day
                        </Text>
                      </View>
                      <View style={styles.actionFlex}>
                        <TouchableOpacity
                          onPress={() =>
                            dispatch(
                              removeTechFromCart({
                                service_id: item.service_id,
                              }),
                            )
                          }>
                          <Text style={[styles.deleteBtn, { marginTop: 10 }]}>
                            Delete
                          </Text>
                        </TouchableOpacity>
                        {/* add increment and decrement btn if need */}
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>

            <View
              style={{
                marginBottom: 5,
                backgroundColor: 'white',
                padding: 10,
              }}>
              <Text
                style={{
                  color: '#2c2c2c',
                  fontSize: 14,
                  fontFamily: 'Montserrat-SemiBold',
                }}>
                Event details
              </Text>
              <Text
                style={{
                  color: '#cc0000ff',
                  marginTop: 5,
                  fontSize: 10, letterSpacing: 1,
                  fontFamily: 'Montserrat-Medium',
                }}>
                * Fill all the mandatory fields carefully before submit
              </Text>
              <View style={{ marginVertical: 10 }}>
                <View style={{ marginVertical: 5 }}>
                  <TouchableOpacity
                    style={{
                      borderColor: 'green',
                      borderWidth: 1,
                      padding: 10,
                      borderRadius: 10,
                      marginVertical: 10,
                      borderStyle: 'dashed',
                    }}
                    onPress={() => navigation.navigate('Address List')}>
                    <Text
                      style={{
                        color: 'green',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        textAlign: 'center',
                        fontSize: 12,
                      }}>
                      📍 Select Address {asterisk()}
                    </Text>
                  </TouchableOpacity>
                  {addressDataContext !== null && (
                    <View
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        fontFamily: 'Montserrat-Medium',
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        // marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {addressDataContext?.selected_region}{' '}
                      </Text>
                    </View>
                  )}
                </View>
                <View style={{ marginVertical: 5 }}></View>
                <View style={styles.fieldsRowLoyout}>
                  <View style={styles.flexColumnLeft}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Event Venue Name {asterisk()}
                    </Text>
                    <TextInput
                      placeholder="Event Venue"
                      placeholderTextColor="#a3a3a3"
                      onChangeText={text => setEventVenue(text)}
                      style={{
                        borderRadius: 10,
                        // width: '100%',
                        // height: 50,
                        padding: 10,
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                        fontSize: 12,
                        // letterSpacing: 1,
                      }}
                    />
                  </View>
                  <View style={styles.flexColumnRight}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Event Name {asterisk()}
                    </Text>
                    <TextInput
                      placeholder="e.g., Next-Gen Conference"
                      placeholderTextColor="#a3a3a3"
                      onChangeText={text => setEventName(text)}
                      style={{
                        borderRadius: 10,
                        // width: '100%',
                        // height: 50,
                        padding: 10,
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                        fontSize: 12,
                        // letterSpacing: 1,
                      }}
                    />
                  </View>
                </View>
                <View style={styles.fieldsRowLoyout}>
                  <View style={styles.flexColumnLeft}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Setup Start Date {asterisk()}
                    </Text>
                    <TouchableOpacity
                      onPress={handleSetupStart}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {selectSetupStartDate === ''
                          ? 'Select Date'
                          : selectSetupStartDate}
                      </Text>
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={eventSetupStartDate}
                      mode="date"
                      onConfirm={handleConfirmStart}
                      onCancel={hideSetupStartDatePicker}
                      minimumDate={eventStartDateObj}
                      maximumDate={eventEndDateObj}
                    />
                  </View>
                  <View style={styles.flexColumnRight}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Setup End Date {asterisk()}
                    </Text>
                    <TouchableOpacity
                      onPress={handleSetupEnd}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {selectSetupEndDate === ''
                          ? 'Select Date'
                          : selectSetupEndDate}
                      </Text>
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={eventSetupEndDate}
                      mode="date"
                      onConfirm={handleConfirmEnd}
                      onCancel={hideSetupEndDatePicker}
                      minimumDate={eventStartDateObj}
                      maximumDate={eventEndDateObj}
                    />

                  </View>
                  <View style={styles.flexColumnRight}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Rehearsal Date {asterisk()}
                    </Text>
                    <TouchableOpacity
                      onPress={handleRehearsalDate}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {selectRehearsalDate === ''
                          ? 'Select Date'
                          : selectRehearsalDate}
                      </Text>
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={rehearsalDate}
                      mode="date"
                      onConfirm={handleConfirmRehearsal}
                      onCancel={hideRehearsalDatePicker}
                      minimumDate={eventStartDateObj}
                      maximumDate={eventEndDateObj}
                    />
                  </View>
                </View>
                {/* rehearsal start and end time */}
                <View style={styles.fieldsRowLoyout}>
                  <View style={styles.flexColumnLeft}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Rehearsal Start Time {asterisk()}
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowRehearsalStart(true)}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {rehearsalStartTime
                          ? rehearsalStartTime.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          })
                          : 'Select Time'}
                      </Text>
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={showRehearsalStart}
                      mode="time"
                      onConfirm={handleConfirmRehearsalStartTiming}
                      onCancel={() => setShowRehearsalStart(false)}
                    />
                  </View>

                  <View style={styles.flexColumnRight}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Rehearsal End Time {asterisk()}
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowRehearsalEnd(true)}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {rehearsalEndTime
                          ? rehearsalEndTime.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          })
                          : 'Select Time'}
                      </Text>
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={showRehearsalEnd}
                      mode="time"
                      onConfirm={handleConfirmRehearsalEndTiming}
                      onCancel={() => setShowRehearsalEnd(false)}
                    />
                  </View>
                  {/*  */}
                </View>
                <View style={styles.fieldsRowLoyout}>
                  {/* .....setup....start... date....*/}
                  <View style={styles.flexColumnLeft}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Event Start Date {asterisk()}
                    </Text>
                    <View
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {dateSelection.startDate}
                      </Text>
                    </View>
                  </View>
                  {/* ........setup end date..........*/}
                  <View style={styles.flexColumnRight}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Event End Date {asterisk()}
                    </Text>
                    <View
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {dateSelection.endDate}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.flexColumnRight}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Event Main Date {asterisk()}
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowMainDate(true)}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {eventMainDate === ''
                          ? 'Select Date'
                          : eventMainDate}
                      </Text>
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={showMainDate}
                      mode="date"
                      onConfirm={handleConfirmEventMainDate}
                      onCancel={() => setShowMainDate(false)}
                      minimumDate={eventStartDateObj}
                      maximumDate={eventEndDateObj}
                    />
                  </View>
                </View>
                <View style={styles.fieldsRowLoyout}>
                  {/* .............event start time........... */}
                  <View style={styles.flexColumnLeft}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Event Start Time {asterisk()}
                    </Text>

                    <TouchableOpacity
                      onPress={openEventTimePicker}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {selectedEventTime
                          ? selectedEventTime.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          })
                          : 'Select Time'}
                      </Text>
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={showEventTime}
                      mode="time"
                      onConfirm={handleConfirmEventTime}
                      onCancel={hideEventDatePicker}
                    />
                  </View>
                  {/* ........event...end..time............. */}
                  <View style={styles.flexColumnRight}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Event End Time {asterisk()}
                    </Text>
                    {/* <Text
                    style={{
                      color: 'red',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                      fontSize: 10,
                    }}>
                    Please select a time at least 1 hour from now.
                  </Text> */}
                    <TouchableOpacity
                      onPress={openEventEndTimePicker}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {selectedEventEndTime
                          ? selectedEventEndTime.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          })
                          : 'Select Time'}
                        {/* {selectedEventEndTime === ''
                          ? 'Select Time'
                          : selectedEventEndTime} */}
                      </Text>
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={showEventEndTime}
                      mode="time"
                      onConfirm={handleConfirmEventEndTime}
                      onCancel={hideEventEndTimePicker}
                    />
                  </View>
                  {/*  */}
                </View>

                {/* .....setupt dates.......*/}
                <View style={styles.fieldsRowLoyout}>
                  {/* ..............setup start time */}
                  <View style={styles.flexColumnLeft}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Event Setup Start Time {asterisk()}
                    </Text>
                    <TouchableOpacity
                      onPress={showSetupStartPicker}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {selectSetupStart === ''
                          ? 'Select Time'
                          : selectSetupStart}
                      </Text>
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={eventSetupStart}
                      mode="time"
                      onConfirm={handleConfirm}
                      onCancel={hideSetupStartPicker}
                    />
                  </View>
                  {/* ............setup end time */}
                  <View style={styles.flexColumnRight}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Event Setup End Time {asterisk()}
                    </Text>
                    <TouchableOpacity
                      onPress={showSetupEndPicker}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                      }}>
                      <Text
                        style={{
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                          marginVertical: 3,
                          fontSize: 12,
                        }}>
                        {selectSetupEnd === '' ? 'Select Time' : selectSetupEnd}
                      </Text>
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={eventSetupEnd}
                      mode="time"
                      onConfirm={handleSeutpEndConfirm}
                      onCancel={hideSetupEndPicker}
                    />
                  </View>
                </View>

                <View
                  style={{
                    marginVertical: 5,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                  <Text
                    style={{
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                      flex: 0.6,
                      fontSize: 12,
                    }}>
                    Event Invitation
                  </Text>
                  <TouchableOpacity onPress={uploadInvitation}>
                    <Text
                      style={{
                        color: 'black',
                        fontSize: 12,
                        // marginLeft: 5,
                        fontFamily: 'Montserrat-Medium',
                      }}>
                      {invitationFileName ? (
                        invitationFileName
                      ) : (
                        <>
                          <Feather name="upload" size={20} color="black" />{' '}
                          Upload invitation
                        </>
                      )}
                    </Text>
                  </TouchableOpacity>
                </View>
                <View
                  style={{
                    marginVertical: 5,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                  <Text
                    style={{
                      color: 'black',
                      fontFamily: 'Montserrat-Medium',
                      marginVertical: 3,
                      flex: 0.6,
                      fontSize: 12,
                    }}>
                    Gate Pass
                  </Text>
                  <TouchableOpacity onPress={uploadGatePass}>
                    <Text
                      style={{
                        color: 'black',
                        fontSize: 12,
                        marginLeft: 5,
                        fontFamily: 'Montserrat-Medium',
                      }}>
                      {gatePassFileName ? (
                        gatePassFileName
                      ) : (
                        <>
                          <Feather name="upload" size={25} color="black" />{' '}
                          Upload gate pass
                        </>
                      )}
                    </Text>
                  </TouchableOpacity>
                </View>
                <View
                  style={{
                    marginVertical: 5,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                  <View style={{ flex: 0.6, marginRight: 2 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Receiver Name {asterisk()}
                    </Text>
                    <TextInput
                      placeholderTextColor="#a3a3a3"
                      value={receivername}
                      onChangeText={text => {
                        const onlyLetters = text.replace(/[^A-Za-z .]+/g, "");
                        setreceivername(onlyLetters);
                      }}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                        fontSize: 12,
                      }}
                    />
                  </View>
                  <View style={{ flex: 0.6, marginLeft: 2 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 3,
                        fontSize: 12,
                      }}>
                      Receiver Mobile Number {asterisk()}
                    </Text>
                    <TextInput
                      placeholderTextColor="#a3a3a3"
                      value={receivernumber}
                      onChangeText={text => {
                        const sanitized = text.replace(/[^0-9]/g, '');
                        setreceivernumber(sanitized);
                        // setreceivernumber(text.replace(/[^0-9]/g, ''))
                      }}
                      keyboardType="number-pad"
                      maxLength={10}
                      style={{
                        borderRadius: 10,
                        padding: 10,
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        paddingLeft: 16,
                        borderColor: '#d7d7d7',
                        borderWidth: 1,
                        marginTop: 5,
                        fontSize: 12,
                      }}
                    />
                  </View>
                </View>
              </View>
            </View>
            <View style={{ backgroundColor: 'white', padding: 10 }}>
              {userDataFromContext?.company_profile[0]?.company_type !==
                'Self/Others' && (
                  <View>
                    <Text
                      style={{
                        color: 'green',
                        fontFamily: 'Montserrat-Medium',
                        marginVertical: 5,
                        fontSize: 12,
                      }}>
                      <Feather name="check-circle" color="green" size={13} /> PAN
                      card details has been uploaded successfully
                    </Text>
                  </View>
                )}
              <TouchableWithoutFeedback onPress={closeTooltip}>
                <View style={{ position: 'relative', zIndex: 1 }}>
                  <View
                    style={{
                      borderWidth: 1,
                      borderColor: '#eee',
                      padding: 15,
                      borderTopLeftRadius: 10,
                      borderTopRightRadius: 10,
                      borderBottomColor: '#e1e1e1',
                      // borderBottomWidth: 2,
                      // backgroundColor: 'white',
                      // elevation: 1,
                    }}>
                    <Text
                      style={{
                        color: '#2c2c2c',
                        fontSize: 14,
                        fontFamily: 'Montserrat-SemiBold',
                        // letterSpacing: 1,
                      }}>
                      Bill Details{' '}
                      <TouchableOpacity onPress={toggleTooltip}>
                        <AntDesign name="infocirlce" size={10} color="black" />
                      </TouchableOpacity>
                    </Text>
                  </View>
                  {showTooltip && (
                    <View
                      style={{
                        position: 'absolute', // Tooltip position relative to the icon
                        backgroundColor: '#f0f0f0',
                        padding: 10,
                        borderRadius: 5,
                        top: 40, // Adjust based on your design
                        left: 20, // Adjust based on your design
                        shadowColor: '#000', // Optional: add shadow for better visibility
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.25,
                        shadowRadius: 3.84,
                        elevation: 5,
                      }}>
                      <Text style={{ fontSize: 12, color: '#000' }}>
                        Prices may vary based on the selected event date
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableWithoutFeedback>
              <View
                style={{
                  borderWidth: 1,
                  borderTopWidth: 0,
                  padding: 15,
                  borderColor: '#eee',
                }}>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 12,
                      }}>
                      Cart Value
                    </Text>
                  </View>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        textAlign: 'right',
                        fontSize: 12,
                      }}>
                      {/* <MaterialIcons
                        name="currency-rupee"
                        size={13}
                        color="black"
                      /> */}
                      {formatAmount(cartValue, 2)}
                    </Text>
                  </View>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 10,
                  }}>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 12,
                      }}>
                      Event Days
                    </Text>
                  </View>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        textAlign: 'right',
                        fontSize: 12,
                      }}>
                      {dateSelection.numberOfDays} Days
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
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-SemiBold',
                        fontSize: 12,
                      }}>
                      Base Amount
                    </Text>
                  </View>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-SemiBold',
                        textAlign: 'right',
                        fontSize: 12,
                      }}>
                      {/* <MaterialIcons
                        name="currency-rupee"
                        size={13}
                        color="black"
                      /> */}
                      {/* number of days with cart value */}
                      {formatAmount(total, 2)}
                    </Text>
                  </View>
                </View>
                {userDataFromContext?.company_profile[0]?.company_type !==
                  'Self/Others' && (
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        marginTop: 10,
                      }}>
                      <View style={{ flex: 0.5 }}>
                        <Text
                          style={{
                            color: 'black',
                            fontFamily: 'Montserrat-Medium',
                            fontSize: 12,
                          }}>
                          TDS Charges (2%)
                        </Text>
                      </View>
                      <View style={{ flex: 0.5 }}>
                        <Text
                          style={{
                            color: 'black',
                            fontFamily: 'Montserrat-Medium',
                            textAlign: 'right',
                            fontSize: 12,
                          }}>
                          -
                          {/* <MaterialIcons
                        name="currency-rupee"
                        size={13}
                        color="black"
                      />{" "} */}
                          {formatAmount(tdsDeduction, 2)}
                        </Text>
                      </View>
                    </View>
                  )}
                {userDataFromContext?.company_profile.length > 0 &&
                  userDataFromContext?.company_profile[0]?.company_type !==
                  'Self/Others' && (
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        marginTop: 10,
                        alignItems: 'center',
                      }}>
                      <View style={{ flex: 0.5 }}>
                        <Text
                          style={{
                            color: 'black',
                            fontFamily: 'Montserrat-SemiBold',
                            fontSize: 12,
                          }}>
                          Amount After TDS Deduction
                        </Text>
                      </View>
                      <View style={{ flex: 0.5 }}>
                        <Text
                          style={{
                            color: 'black',
                            fontFamily: 'Montserrat-SemiBold',
                            textAlign: 'right',
                            fontSize: 12,
                          }}>
                          {/* Amount After TDS Deduction */}
                          {formatAmount(amountAfterTDSDeduction, 2)}
                        </Text>
                      </View>
                    </View>
                  )}

                {/* <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    // alignItems: 'center',
                    marginTop: 10,
                  }}>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 12,
                      }}>
                      GST (18%)
                    </Text>
                  </View>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        textAlign: 'right',
                        fontSize: 12,
                      }}>
                      {formatAmount(gst, 2)}
                    </Text>
                  </View>
                </View> */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 10,
                  }}>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 12,
                      }}>
                      CGST (9%)
                    </Text>
                  </View>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 12,
                        textAlign: 'right',
                      }}>
                      {formatAmount(calculateTax, 2)}
                    </Text>
                  </View>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 10,
                  }}>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 12,
                      }}>
                      SGST (9%)
                    </Text>
                  </View>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 12,
                        textAlign: 'right',
                      }}>
                      {formatAmount(calculateTax, 2)}
                    </Text>
                  </View>
                </View>
                {/* <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 10,
                  }}>
                  <View style={{flex: 0.5}}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 12,
                      }}>
                      Sub Total
                    </Text>
                  </View>
                  <View style={{flex: 0.5}}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        textAlign: 'right',
                        fontSize: 12,
                      }}>
                      {formatAmount(subTotal, 2)}
                    </Text>
                  </View>
                </View> */}
                {/* <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    // alignItems: 'center',
                    marginTop: 10,
                  }}>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        fontSize: 12,
                      }}>
                      GST (18%)
                    </Text>
                  </View>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                        textAlign: 'right',
                        fontSize: 12,
                      }}>
                      {formatAmount(gst, 2)}
                    </Text>
                  </View>
                </View> */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 10,
                    alignItems: 'center',
                  }}>
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-SemiBold',
                        fontSize: 13,
                      }}>
                      Grand Total
                    </Text>
                    {userDataFromContext?.company_profile.length > 0 &&
                      userDataFromContext?.company_profile[0]?.company_type !==
                      'Self/Others' && (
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
                  <View style={{ flex: 0.5 }}>
                    <Text
                      style={{
                        color: 'black',
                        fontFamily: 'Montserrat-SemiBold',
                        fontSize: 13,
                        textAlign: 'right',
                      }}>
                      {' '}
                      <MaterialIcons
                        name="currency-rupee"
                        size={13}
                        color="black"
                      />
                      {formatAmount(grandTotal, 2)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
            <View
              style={{
                marginTop: 5,
                // marginBottom: 5,
                backgroundColor: 'white',
                paddingLeft: 5,
              }}>
              <View style={{ padding: 5 }}>
                <Text
                  style={{
                    fontSize: 13,
                    color: 'green',
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  Terms & Conditions
                </Text>
                <View style={{ flexDirection: 'row',marginTop:5 }}>
                  <View 
                  style={{ flex: 0.1}}>                 
                    <Checkbox.Android
                      status={checked ? 'checked' : 'unchecked'}
                      onPress={() => {
                        setChecked(!checked);
                      }}
                      // backgroundColor="#86198F"
                      color='#86198F'
                      uncheckedColor='#878787' 
                    />                    
                  </View>
                  <View style={{ flex: 0.9, flexDirection: 'row', marginTop: 8 }}>
                    <Text
                      style={{
                        fontSize: 12,
                        color: 'black',
                        fontFamily: 'Montserrat-Medium',
                      }}>
                    {' '}  By clicking you accept the{' '}
                    </Text>
                    <TouchableOpacity onPress={openModal}>
                      <Text
                        style={{
                          fontSize: 12,
                          color: '#86198F',
                          fontFamily: 'Montserrat-Bold',
                        }}>
                        Terms & Conditions
                      </Text>
                    </TouchableOpacity>

                    {/* <TouchableOpacity onPress={openModal}>
                      <Text
                        style={{
                          fontSize: 12,
                          // textAlign: 'left',
                          color: 'black',
                          textDecorationLine: 'underline',
                          fontFamily: 'Montserrat-SemiBold',
                          marginTop: 6,
                        }}>
                        Read More
                      </Text>
                    </TouchableOpacity> */}
                  </View>
                </View>
              </View>
            </View>
            <View
              style={{
                backgroundColor: 'white',
                borderTopColor: '#e1e1e1',
                borderWidth: 1,
                borderColor: 'transparent',
                marginBottom: 80,
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  padding: 10,
                  alignItems: 'center',
                }}>
                <View style={{ flex: 0.4 }}>
                  <Text
                    style={{
                      fontSize: 20,
                      color: 'black',
                      fontFamily: 'Montserrat-SemiBold',
                      fontSize: 15,
                    }}>
                    ₹{formatAmount(grandTotal, 2)}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: '#555',
                      fontFamily: 'Montserrat-Medium',
                      // letterSpacing: 1,
                      // marginTop: 5,
                    }}>
                    Grand Total
                  </Text>
                </View>

                <View style={{ flex: 0.6 }}>
                  <TouchableOpacity
                    style={{
                      backgroundColor: checked
                        ? THEMECOLOR.mainColor
                        : '#7d8592',
                      padding: 10,
                      borderRadius: 7,
                      flexDirection: 'row',
                      alignContent: 'center',
                      justifyContent: 'space-between',
                    }}
                    onPress={checked ? preceedCheckout : null}>
                    <Text
                      style={{
                        color: 'white',
                        fontSize: 14,
                        fontFamily: 'Montserrat-SemiBold',
                      }}>
                      Checkout
                    </Text>
                    <AntDesign
                      style={{ marginTop: 4 }}
                      name="arrowright"
                      size={15}
                      color="white"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Terms & Conditions */}
          <Modal
            // animationIn="slideInUp"
            visible={showPolicy}
            // deviceWidth={deviceWidth}
            style={{
              margin: 0,
              position: 'absolute',
              width: '100%',
              backgroundColor: 'white',
              shadowColor: '#000',
              height: '100%',
              // marginTop: '15%',
            }}
          // transparent={true}
          >
            <TouchableOpacity
              style={{ position: 'absolute', zIndex: 111, top: 39, left: 7 }}
              onPress={closeModal}>
              <Ionicons
                name="arrow-back"
                color="black"
                size={25}
                onPress={closeModal}
              />
            </TouchableOpacity>
            <Text
              style={{
                fontSize: 15,
                color: 'black',
                textAlign: 'center',
                padding: 10,
                fontFamily: 'Montserrat-SemiBold',
                marginTop: 35,
              }}>
              TERMS AND CONDITIONS OF USE
            </Text>
            <ScrollView ref={scrollViewRef} style={styles.container}>
              <TermsNCondition />
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 0.1, }}>
                  <Checkbox.Android
                    status={checked ? 'checked' : 'unchecked'}
                    onPress={() => {
                      setChecked(!checked);
                    }} 
                      color="#86198F"
                      uncheckedColor="#86198F"
                  />                   
                </View>
                <View style={{ flex: 0.9 }}>
                  <Text
                    style={{
                      fontSize: 13,
                      color: '#555',
                      fontFamily: 'Montserrat-Medium',
                      marginTop: 10,
                    }}>
        {`Once booked service, you will get to chat with vendors/ Celebrities/ DJs/ etc. You will be provided with their managers or PAs numbers. Please DO NOT misuse or engage in shady activities. Your account will be terminated immediately.`.substring(
                      0,
                      79,
                    )}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  marginVertical: 20,
                  marginBottom: 200,
                }}>
                <TouchableOpacity
                  onPress={agreeToTerms}
                  style={{
                    backgroundColor: THEMECOLOR.mainColor,
                    padding: 10,
                    borderRadius: 7,
                    elevation: 3,
                  }}>
                  <Text
                    style={{
                      color: 'white',
                      fontSize: 13,
                      fontFamily: 'Montserrat-SemiBold',
                    }}>
                    Continue To Checkout
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
            <TouchableOpacity
              style={{
                position: 'absolute',
                zIndex: 111,
                top: deviceHeight - 200,
                right: 17,
                borderRadius: 50,
              }}
              onPress={scrollToTop}>
              <Ionicons name="chevron-up-circle" color="black" size={45} />
            </TouchableOpacity>
          </Modal>
        </>
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    // flex: 1,
    paddingHorizontal: 15,
    // backgroundColor: "#f9f9f9",
  },
  cartBox: {
    backgroundColor: 'white',
    padding: 5,
    borderRadius: 2,
    marginTop: 1,
  },
  cartFlexItem: {
    flexDirection: 'row',
    flex: 1,
  },
  cartFlexColumn1: {
    flex: 0.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemImage: {
    width: 60,
    height: 60,
    alignSelf: 'center',
    borderRadius: 10,
  },
  cartFlexColumn2: {
    marginLeft: 12,
    flex: 0.8,
  },
  itemName: {
    fontSize: 13,
    color: '#333',
    fontFamily: 'Montserrat-SemiBold',
  },
  fieldsRowLoyout: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  flexColumnLeft: {
    flex: 0.5,
    marginVertical: 5,
    marginRight: 2,
  },
  flexColumnRight: {
    flex: 0.5,
    marginVertical: 5,
    marginLeft: 2,
  },
  itemsPrices: {
    color: '#404040',
    fontSize: 15,
    fontFamily: 'Montserrat-SemiBold',
  },
  actionFlex: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    // marginTop: 5,
  },
  deleteBtn: {
    color: '#BE185D',
    fontSize: 12,
    fontFamily: 'Montserrat-Medium',
  },
  actionBtn: {
    flexDirection: 'row',
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 7,
    justifyContent: 'center',
    marginHorizontal: 5,
    borderColor: '#E0E0E0',
    borderWidth: 1,
    width: 80,
  },
  decrementBtn: {
    textAlign: 'left',
    marginRight: 10,
  },
  incrementBtn: {
    textAlign: 'right',
    marginLeft: 10,
  },
  emptyCart: {
    // flex: 1,
    // justifyContent: 'center',
    // alignItems: 'center',
    padding: 20,
    marginTop: '50%',
  },
  emptyCartText: {
    fontSize: 15,
    textAlign: 'center',
    color: '#adadad',
    fontFamily: 'Montserrat-Medium',
    // marginTop: 10,
  },
  para: {
    color: 'black',
    fontFamily: 'Montserrat-Medium',
    fontSize: 13,
    marginVertical: 5,
  },
  header: {
    fontSize: 17,
    marginBottom: 16,
    textAlign: 'center',
    color: '#333',
    fontFamily: 'Montserrat-SemiBold',
  },
});
