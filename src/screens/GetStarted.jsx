import {
  BackHandler,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect} from 'react';
import {useNavigation} from '@react-navigation/native';
import THEMECOLOR from '../utilities/color';
import {SafeAreaView} from 'react-native-safe-area-context';

const GetStarted = () => {
  const navigation = useNavigation();
  useEffect(() => {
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
        alignItems: 'center',
      }}>
      <StatusBar translucent backgroundColor="white" barStyle="dark-content" />
      <Image
        source={require('../../assets/unsplash_fouVDmGXoPI.png')}
        style={{
          resizeMode: 'cover',
          height: '100%',
          width: '100%',
          opacity: 0.7,
          backgroundColor: 'black',
        }}
      />
      <View style={{position: 'absolute', bottom: 100, padding: 15}}>
        <Text
          style={{
            color: 'white',
            textAlign: 'center',
            fontSize: 30,
            fontFamily: 'Montserrat-Bold',
            letterSpacing: 0.34,
            wordWrap: 'break-word',
          }}>
          Dream it. Plan it. Celebrate it. 🎉
        </Text>
        <Text
          style={{
            color: '#F2F2F2',
            fontSize: 16,
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
            lineHeight: 21.56,
            letterSpacing: 0.14,
            wordWrap: 'break-word',
            marginVertical: 10,
          }}>
          Your perfect event is just a few taps away!"
        </Text>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate(
              // 'Calender',
              'Onboarding',
            )
          }
          style={{
            width: '100%',
            padding: 12,
            backgroundColor: THEMECOLOR.mainColor,
            borderRadius: 4,
            overflow: 'hidden',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 4,
            display: 'inline-flex',
          }}>
          <Text
            style={{
              color: THEMECOLOR.mainTextColor,
              fontSize: 14,
              fontFamily: 'Montserrat-SemiBold',
              lineHeight: 24,
              wordWrap: 'break-word',
            }}>
            Start Now
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default GetStarted;

const styles = StyleSheet.create({});
