import {
  View,
  Text,
  Image,
  TouchableOpacity,
  BackHandler,
  StatusBar,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import THEMECOLOR from '../utilities/color';
import {useNavigation} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';

export default function Onboarding() {
  const navigation = useNavigation();
  const [showDisplay, setShowDisplay] = useState(0);

  const handleNext = nextScreen => {
    setShowDisplay(nextScreen);
  };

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

  const boardingMessage = [
    {
      image: require('../../assets/unsplash_MkTh65JGIlU.png'),
      title: 'Make Every Event Unforgettable 🎉',
      description:
        'From intimate gatherings to grand celebrations, we help you create moments that matter.',
      buttonNext: 'Next',
      buttonBack: false,
      action: () => handleNext(1),
    },
    {
      image: require('../../assets/unsplash_MkTh65JGIlU(1).png'),
      title: 'Plan, Organize, Celebrate',
      description: 'Customize your event details effortlessly',
      buttonNext: 'Next',
      buttonBack: true,
      action: () => handleNext(2),
      actionBack: () => handleNext(0),
    },
    {
      image: require('../../assets/unsplash_MkTh65JGIlU(2).png'),
      title: 'Your Perfect Event Starts Here',
      description: 'Let’s turn your vision into reality. Start planning today!',
      buttonNext: 'Start',
      buttonBack: true,
      action: () => navigation.navigate('Login'),
      actionBack: () => handleNext(1),
    },
  ];

  return (
    <SafeAreaView style={{flex: 1}}>
      <StatusBar backgroundColor="white" translucent barStyle="dark-content" />
      <Image
        style={{
          width: '100%',
          height: 400,
        }}
        source={boardingMessage[showDisplay].image}
      />
      <View
        style={{
          flex: 1, // Use remaining space
          paddingLeft: 16,
          paddingRight: 16,
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center',
          gap: 32,
          display: 'inline-flex',
        }}>
        <View
          style={{
            alignSelf: 'stretch',
            height: 150,
            flexDirection: 'column',
            justifyContent: 'flex-start',
            alignItems: 'flex-start',
            gap: 8,
            display: 'flex',
          }}>
          <Text
            style={{
              alignSelf: 'stretch',
              textAlign: 'center',
              color: '#404040',
              fontSize: 20,
              fontFamily: 'Montserrat-Bold',
              lineHeight: 28.4,
              wordWrap: 'break-word',
              marginTop: 20,
            }}>
            {boardingMessage[showDisplay].title}
          </Text>
          <Text
            style={{
              alignSelf: 'stretch',
              textAlign: 'center',
              color: '#757575',
              fontSize: 13,
              fontFamily: 'Montserrat-Medium',
              lineHeight: 21.6,
              wordWrap: 'break-word',
            }}>
            {boardingMessage[showDisplay].description}
          </Text>
        </View>

        <View
          style={{
            // alignSelf: 'stretch',
            // justifyContent: 'center',
            // alignItems: 'center',
            gap: 8,
            display: 'inline-flex',
            flexDirection: 'row',
          }}>
          {boardingMessage.map((_, index) => (
            <View
              key={index}
              style={{
                width: 10,
                height: 10,
                position: 'relative',
              }}>
              <View
                style={{
                  width: 10,
                  height: 10,
                  left: 0,
                  top: 0,
                  position: 'absolute',
                  backgroundColor:
                    showDisplay === index ? '#C026D3' : '#E0E0E0',
                  borderRadius: 9999,
                }}
              />
            </View>
          ))}
        </View>
      </View>

      {/* Fixed button container */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'absolute', // Fixed at bottom
          bottom: 60,
          width: '100%',
          paddingLeft: 16,
          paddingRight: 16,
          paddingBottom: 16,
        }}>
        {boardingMessage[showDisplay].buttonBack && (
          <TouchableOpacity
            style={{flex: 0.5}}
            onPress={boardingMessage[showDisplay].actionBack}>
            <Text
              style={{
                color: THEMECOLOR.mainColor,
                fontSize: 14,
                fontFamily: 'Montserrat-Bold',
                textAlign: 'center',
              }}>
              Back
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={boardingMessage[showDisplay].action}
          style={{
            flex: boardingMessage[showDisplay].buttonBack ? 0.5 : 1,
            paddingTop: 10,
            paddingBottom: 10,
            backgroundColor: THEMECOLOR.mainColor,
            borderRadius: 4,
            justifyContent: 'center',
            alignItems: 'center',
            height: 40,
          }}>
          <Text
            style={{
              color: THEMECOLOR.mainTextColor,
              fontSize: 14,
              fontFamily: 'Montserrat-Bold',
            }}>
            {boardingMessage[showDisplay].buttonNext}
          </Text>
        </TouchableOpacity>
      </View>

      {showDisplay !== boardingMessage.length - 1 && (
        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
          style={{
            paddingLeft: 12,
            paddingRight: 12,
            paddingBottom: 25,
            borderRadius: 4,
            overflow: 'hidden',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 4,
            display: 'inline-flex',
          }}>
          <Text
            style={{
              color: '#0891B2',
              fontSize: 13,
              fontFamily: 'Montserrat-SemiBold',
              lineHeight: 15,
            }}>
            Skip
          </Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}
