import {
  View,
  Text,
  StatusBar,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import React from 'react';
import useBackHandler from '../utilities/useBackHandler';
import Fontisto from 'react-native-vector-icons/Fontisto';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

export default function Notifications() {
  useBackHandler();
  const navigation = useNavigation();

  const notificationData = [
    // {
    //   _id: 1,
    //   name: 'Booked Successfully',
    // },
    // { _id: 2, name: 'Rescheduled Successfully' },
  ];
  console.log("notificationData", notificationData);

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
        }}>
        <View
          style={{
            flexDirection: 'row',
            // justifyContent: 'space-evenly',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}>
          <TouchableOpacity
            style={{ marginRight: 25 }}
            onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={23} color="black" />
          </TouchableOpacity>

          <Text
            style={{
              fontFamily: 'Montserrat-SemiBold',
              fontSize: 17,
              color: 'black',
            }}>
            Notifications
          </Text>
        </View>
      </View>
      {/* {notificationData.length < 0 ? ( */}
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Fontisto
          name="bell-alt"
          size={70}
          color="#a3a3a3"
          style={{
            marginBottom: 13,
          }}
        />
        <Text
          style={{
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 16,
            color: '#a3a3a3',
            //   letterSpacing: 1,
            marginTop: 10,
          }}>
          Your notifications live here...
        </Text>
      </View>
      {/* ) : (
        <ScrollView>
          {notificationData.map((item, idx) => (
            <View
              key={idx}
              style={{
                flex: 1,
                backgroundColor: 'white',
                elevation: 1,
                marginBottom: 5
              }}>
              <Text
                style={{
                  fontSize: 13,
                  color: 'black',
                  fontFamily: 'Montserrat-Medium',
                }}>
                {item.name}
              </Text>
            </View>
          ))}
        </ScrollView>
      )} */}
    </SafeAreaView>
  );
}
