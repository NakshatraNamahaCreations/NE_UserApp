import {
  View,
  Text,
  Pressable,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import React, { useEffect, useRef } from 'react';
import Feather from 'react-native-vector-icons/Feather';
import Octicons from 'react-native-vector-icons/Octicons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { useNavigation } from '@react-navigation/native';

const SEARCH_WORDS = ['vendors', 'services', 'products'];
const WORD_HEIGHT = 18;

function AnimatedSearchPlaceholder() {
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let step = 0;
    const tick = () => {
      step += 1;
      Animated.timing(translateY, {
        toValue: -step * WORD_HEIGHT,
        duration: 500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        if (step === SEARCH_WORDS.length) {
          translateY.setValue(0);
          step = 0;
        }
      });
    };
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, [translateY]);

  const textStyle = {
    color: '#737373',
    fontSize: 13,
    fontFamily: 'Montserrat-Medium',
    height: WORD_HEIGHT,
    lineHeight: WORD_HEIGHT,
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
      }}
    >
      <Text style={textStyle}>Search for </Text>
      <View style={{ height: WORD_HEIGHT, overflow: 'hidden' }}>
        <Animated.View style={{ transform: [{ translateY }] }}>
          {[...SEARCH_WORDS, SEARCH_WORDS[0]].map((word, i) => (
            <Text key={`${word}-${i}`} style={textStyle}>
              {word}
            </Text>
          ))}
        </Animated.View>
      </View>
    </View>
  );
}

export default function HeaderFinal({ locationData }) {
  const navigation = useNavigation();
  return (
    <View style={{ backgroundColor: '#740781', paddingTop: 25 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <View style={{ flex: 0.9 }}>
          <Pressable
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              paddingLeft: 10,
              paddingRight: 10,
            }}
            onPress={() => navigation.navigate('Search')}
          >
            <Feather
              name="search"
              size={17}
              color="black"
              style={{
                position: 'absolute',
                zIndex: 11111,
                left: 24,
                top: 4,
              }}
            />
            <View
              style={{
                backgroundColor: 'white',
                borderRadius: 50,
                width: '100%',
                borderWidth: 1,
                borderColor: '#E0E0E0',
                height: 45,
                padding: 5,
                paddingLeft: 40,
                paddingRight: 60,
                marginBottom: 10,
              }}
              editable={false}
            >
              <AnimatedSearchPlaceholder />
            </View>
            <View
              style={{
                flexDirection: 'row',
                position: 'absolute',
                zIndex: 11111,
                right: 30,
                top: -1,
                alignItems: 'center',
                justifyContent: 'flex-end',
              }}
            >
              <Text
                style={{ color: '#e0e0e0', letterSpacing: 1, fontSize: 20 }}
              >
                {' '}
                |{' '}
              </Text>
              {/* <TouchableOpacity style={{marginRight: 10}}>
                <Feather name="mic" size={20} color="black" />
              </TouchableOpacity> */}

              <TouchableOpacity
                onPress={() => {
                  navigation.navigate('Calender');
                }}
              >
                <AntDesign name="calendar" size={20} color="black" />
              </TouchableOpacity>
            </View>
          </Pressable>
        </View>
        <View style={{ flex: 0.1 }}>
          <TouchableOpacity onPress={() => navigation.navigate('Notification')}>
            {/* enable it once notification integrate */}
            {/* <View
              style={{
                backgroundColor: '#f32e53',
                borderRadius: 50,
                position: 'absolute',
                zIndex: 1,
                width: '50%',
                height: '50%',
                left: 10,
                top: -9,
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <Text
                style={{
                  textAlign: 'center',
                  fontSize: 8,
                  fontFamily: 'Montserrat-Medium',
                  color: 'white',
                }}>
                100
              </Text>
            </View> */}
            <Feather
              name="bell"
              size={22}
              color="white"
              style={{
                marginBottom: 11,
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => navigation.navigate('ManualLocationEntry')}
        style={{
          paddingHorizontal: 15,
          flexDirection: 'row',
          paddingRight: 30,
        }}
      >
        <Octicons
          name="location"
          style={{ marginTop: 9 }}
          size={19}
          color="white"
        />
        <Text
          numberOfLines={1}
          style={{
            fontSize: 13,
            marginVertical: 10,
            color: 'white',
            marginLeft: 10,
            // width: 250,
            fontFamily: 'Montserrat-SemiBold',
          }}
        >
          {locationData}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
