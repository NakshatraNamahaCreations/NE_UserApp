import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert, 
  StatusBar,
} from 'react-native';
import React from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { apiUrl } from '../../api-services/api-constants';
import moment from 'moment';
import axios from 'axios';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ReasonForCancel = () => {
  useBackHandler();
  const navigation = useNavigation();
  const route = useRoute();
  const bookingInfo = route.params.bookingInfo;
  const refreshStatus = route.params.refreshStatus;
  const [reasonForCancel, setReasonForCancel] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  console.log('bookingInfo in reason for cancel order', bookingInfo);

  const handleCancelEvent = async () => {
    setLoading(true);
    try {
      const config = {
        url: `${apiUrl.CANCEL_ORDER}${bookingInfo._id}`,
        method: 'put',
        baseURL: apiUrl.BASEURL,
        headers: { 'Content-Type': 'application/json' },
        data: {
          cancel_reason: reasonForCancel,
          cancelled_date: moment().format('LLL'),
        },
      };
      const response = await axios(config);
      if (response.status === 200) {
        Alert.alert('Event Has Cancelled Successfully');
        // navigation.navigate('Home');
        refreshStatus();
        navigation.goBack({ refresh: true });
      }
    } catch (error) {
      console.log('Unknown error:', error);
      if (error.response && error.response.data) {
        Alert.alert('Error', error.response.data.message);
      } else {
        Alert.alert('Error', 'An unknown error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const confirmCancelEvent = () => {
    if (!reasonForCancel) {
      return Alert.alert(
        'Please enter a reason for cancellation');
    }
    Alert.alert(
      'Confirm Cancellation',
      'Are you sure you want to cancel the event?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: () => handleCancelEvent(), // Call actual cancel function if confirmed
        },
      ],
    );
  };

  const asterisk = () => <Text style={{ color: '#f44336' }}>*</Text>;

  return (
    <SafeAreaView style={{ flex: 1, padding: 10 }}>
      <StatusBar translucent barStyle="dark-content" />
      <View
        style={{
          // backgroundColor: 'white',
          // elevation: 2,
          // shadowOpacity: 0,
          // borderBottomWidth: 0,
          // borderBottomColor: 'transparent',
          // paddingVertical: 10,
          // paddingHorizontal: 10,
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}>
          <TouchableOpacity
            style={{ marginRight: 25 }}
            onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={23} color="black" />
          </TouchableOpacity>

          <Text style={{ fontFamily: "Montserrat-SemiBold", fontSize: 17, color: 'black' }}>
            Cancel Event
          </Text>
        </View>
      </View>
      <ScrollView>
        <Text
          style={{
            fontSize: 15,
            marginTop: 10,
            color: 'black',
            textAlign: 'left',
            fontFamily: 'Montserrat-SemiBold', marginTop: 50
          }}>
          Reason For Cancel {asterisk()}
        </Text>
        <View style={{ marginVertical: 10 }}>
          <TextInput
            multiline
            numberOfLines={4}
            placeholder="Enter the reason"
            placeholderTextColor="gray"
            textAlignVertical="top"
            onChangeText={text => setReasonForCancel(text)}
            style={{
              borderWidth: 1,
              borderColor: '#c6c6c6',
              fontFamily: 'Montserrat-Medium',
              fontSize: 15,
              color: 'black',
              borderRadius: 5,
              padding: 10,
              height: 100
            }}
          />
          <View
            style={{
              flexDirection: 'row',
              marginTop: 30,
              justifyContent: 'space-between',
              paddingHorizontal: 50,
            }}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{
                backgroundColor: '#cdcdcd',
                paddingVertical: 10,
                paddingHorizontal: 30,
                borderRadius: 5,
                // flex: 0.5,
              }}>
              <Text
                style={{
                  color: 'black',
                  textAlign: 'center',
                  fontFamily: 'Montserrat-SemiBold',
                }}>
                Back
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={loading ? null : confirmCancelEvent}
              style={{
                backgroundColor: loading ? '#ad2b2b90' : '#ad2b2b',
                paddingVertical: 10,
                borderRadius: 5,
                paddingHorizontal: 10,
                // flexDirection: 'row',
                // justifyContent: 'center',
                // alignItems: 'center',
                // flex: 0.5,
              }}
              disabled={loading}>
              {loading ? (
                <Text
                  style={{
                    color: 'white',
                    textAlign: 'center',
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  Cancelling...
                  {/* <ActivityIndicator size="small" color="#ffffff" /> */}
                </Text>
              ) : (
                <Text
                  style={{
                    color: 'white',
                    textAlign: 'center',
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  Cancel Order
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ReasonForCancel;
