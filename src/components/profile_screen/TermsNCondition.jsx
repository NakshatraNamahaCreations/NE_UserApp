import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import useBackHandler from '../../utilities/useBackHandler';
import axios from 'axios';
import { apiUrl } from '../../api-services/api-constants';
import THEMECOLOR from '../../utilities/color';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

const TermsNCondition = () => {
  useBackHandler();
  const [userContent, setUserContent] = useState([]);
  const [loader, setLoader] = useState(false);
  const navigation = useNavigation();
  const fetchUserData = async () => {
    setLoader(true);
    try {
      const userRes = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_USER_TNC}`,
      );
      if (userRes.status === 200) {
        console.log('userRes', userRes);
        setUserContent(userRes.data);
      }
    } catch (error) {
      console.log('error', error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  return (
  <SafeAreaView style={{ height: '100%' }}>
        <StatusBar translucent barStyle="dark-content" />
      <View
        style={{
          flexDirection: 'row',
          elevation: 2,
          shadowOpacity: 0,
          borderBottomWidth: 0,
          borderBottomColor: 'transparent',
          backgroundColor: 'white',
          padding: 15,
          alignItems: 'center', 
        }}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ flex: 0.1 }}
        >
          <Ionicons name="arrow-back" size={23} color="black" />
        </TouchableOpacity>
        <View style={{ flex: 0.9 }}>
          <Text
            style={{
              fontFamily: 'Montserrat-SemiBold',
              fontSize: 17,
              color: 'black',
            }}
          >
            TERMS AND CONDITIONS OF USE
          </Text>
        </View>
      </View>
      {loader ? (
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            flex: 1,
          }}
        >
          <ActivityIndicator size="large" color={THEMECOLOR.mainColor} />
        </View>
      ) : (
        <ScrollView style={{ paddingHorizontal: 15 }}>
          {userContent.map((ele, idx) => (
            <View key={idx}>
              <Text
                style={{
                  fontSize: 15,
                  color: '#4f4f4f',
                  fontFamily: 'Montserrat-SemiBold',
                  marginVertical: ele.title ? 6 : 0,
                  textAlign: 'justify',
                }}
              >
                {ele.title}
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  lineHeight: 24,
                  color: '#555',
                  fontFamily: 'Montserrat-Medium',
                  textAlign: 'justify',
                }}
              >
                {ele.description}
              </Text>
            </View>
          ))}
          <View style={{ marginBottom: 50 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default TermsNCondition;
