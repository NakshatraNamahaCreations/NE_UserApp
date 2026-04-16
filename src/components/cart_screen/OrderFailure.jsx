import { BackHandler, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import { useNavigation } from '@react-navigation/native';
import THEMECOLOR from '../../utilities/color';
import { SafeAreaView } from 'react-native-safe-area-context';

const OrderFailure = () => {
  const navigation = useNavigation();
  useEffect(() => {
    // setShowConfetti(true);
    const backAction = () => {
      console.log('Back button pressed');
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, []);
  return (
    <SafeAreaView
      style={{
        flex: 1,
        justifyContent: 'center',
      }}>
      <StatusBar translucent barStyle="dark-content" />

      <FontAwesome6
        name="circle-exclamation"
        size={50}
        color="#cc0000ff"
        style={{ textAlign: 'center', marginBottom: 10 }}
      />
      <Text
        style={{
          color: 'black',
          fontFamily: 'Montserrat-SemiBold',
          fontSize: 20,
          marginVertical: 15,
          textAlign: 'center',
        }}>
        Payment Has been Failured
      </Text>
      <TouchableOpacity
        style={{
          backgroundColor: "#9c9c9cff",
          paddingVertical: 13,
          marginHorizontal: 100,
          borderRadius: 5,
        }}
        onPress={() => {
          navigation.navigate('BottomTab');
        }}>
        <Text
          style={{
            color: 'white',
            fontFamily: 'Montserrat-SemiBold',
            textAlign: 'center',
            fontSize: 14,
          }}>
          GO BACK
        </Text>
      </TouchableOpacity>
      {/* {showConfetti && (
        <ConfettiCannon count={200} origin={{x: -10, y: 0}} fadeOut />
      )} */}
    </SafeAreaView>
  );
};

export default OrderFailure;
