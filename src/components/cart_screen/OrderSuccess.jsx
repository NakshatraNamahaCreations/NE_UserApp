import { BackHandler, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import THEMECOLOR from '../../utilities/color';
import { SafeAreaView } from 'react-native-safe-area-context';

const OrderSuccess = () => {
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

      <MaterialCommunityIcons
        name="check-decagram"
        size={50}
        color="#16a34a"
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
        Your Order has been Confirmed
      </Text>
      <TouchableOpacity
        style={{
          backgroundColor: THEMECOLOR.mainColor,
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

export default OrderSuccess;
