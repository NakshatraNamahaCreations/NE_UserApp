import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect } from 'react';
import { useUserContext } from '../../utilities/UserContext';
import useBackHandler from '../../utilities/useBackHandler';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

function UpdateAccount() {
  const { userDataFromContext } = useUserContext();
  const navigation = useNavigation();
  useBackHandler();

  return (
    <SafeAreaView style={{ height: '100%', backgroundColor: 'white', flex: 1 }}>
      <StatusBar translucent barStyle="dark-content" />

      <View
        style={{
          flexDirection: 'row',
          elevation: 2,
          padding: 15,
          alignItems: 'center',
          marginTop: 25,
        }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={23} color="black" />
        </TouchableOpacity>

        <Text
          style={{
            flex: 0.8,
            justifyContent: 'center', 
            textAlign: 'center',
            fontSize: 17,
            color: 'black',  fontWeight:"600",
          }}
        >
          My Profile
        </Text>
      </View>

      <ScrollView style={{ padding: 15 }}>
        <View style={{ marginBottom: 50 }}>
          <Text
            style={{
              color: 'black',
              fontSize: 13,
              fontFamily: 'Montserrat-SemiBold',
              marginVertical: 10,
            }}
          >
            BASIC DETAILS
          </Text>

          <View>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                fontFamily: 'Montserrat-Medium',
                marginVertical: 10,
              }}
            >
              Name:
            </Text>
            <View style={styles.input}>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                  marginVertical: 10,
                }}
              >
                {userDataFromContext?.username}
              </Text>
            </View>
          </View>
          <View>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                fontFamily: 'Montserrat-Medium',
                marginVertical: 10,
              }}
            >
              Email Id:
            </Text>
            <View style={styles.input}>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                  marginVertical: 10,
                }}
              >
                {userDataFromContext?.email}
              </Text>
            </View>
          </View>

          <View>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                fontFamily: 'Montserrat-Medium',
                marginVertical: 10,
              }}
            >
              Mobile Number:
            </Text>
            <View style={styles.input}>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                  marginVertical: 10,
                }}
              >
                {userDataFromContext?.mobilenumber}
              </Text>
            </View>
          </View>
          <View>
            <Text
              style={{
                color: 'black',
                fontSize: 13,
                fontFamily: 'Montserrat-SemiBold',
                marginVertical: 10,
              }}
            >
              COMPANY DETAILS
            </Text>
            <View>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                  marginVertical: 10,
                }}
              >
                Company Name:
              </Text>
              <View style={styles.input}>
                <Text
                  style={{
                    color: 'black',
                    fontSize: 13,
                    fontFamily: 'Montserrat-Medium',
                    marginVertical: 10,
                  }}
                >
                  {userDataFromContext?.company_profile[0]?.company_name
                    ? userDataFromContext?.company_profile[0]?.company_name
                    : 'N/A'}
                </Text>
              </View>
            </View>
            <View>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                  marginVertical: 10,
                }}
              >
                Company Type:
              </Text>
              <View style={styles.input}>
                <Text
                  style={{
                    color: 'black',
                    fontSize: 13,
                    fontFamily: 'Montserrat-Medium',
                    marginVertical: 10,
                  }}
                >
                  {userDataFromContext?.company_profile[0]?.company_type
                    ? userDataFromContext?.company_profile[0]?.company_type
                    : 'N/A'}
                </Text>
              </View>
            </View>

            <View>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                  marginVertical: 10,
                }}
              >
                Designation:
              </Text>
              <View style={styles.input}>
                <Text
                  style={{
                    color: 'black',
                    fontSize: 13,
                    fontFamily: 'Montserrat-Medium',
                    marginVertical: 10,
                  }}
                >
                  {userDataFromContext?.company_profile[0]?.designation
                    ? userDataFromContext?.company_profile[0]?.designation
                    : 'N/A'}
                </Text>
              </View>
            </View>

            <View>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                  marginVertical: 10,
                }}
              >
                PAN Card
              </Text>
              <View style={styles.input}>
                <Text
                  style={{
                    color: 'black',
                    fontSize: 13,
                    fontFamily: 'Montserrat-Medium',
                    marginVertical: 10,
                  }}
                >
                  {userDataFromContext?.company_profile[0]?.pan_number
                    ? userDataFromContext?.company_profile[0]?.pan_number
                    : 'N/A'}
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', flex: 1 }}>
              <View style={{ flex: 0.5 }}>
                <Image
                  source={
                    userDataFromContext?.company_profile[0]?.pan_front_image
                      ? {
                          uri: userDataFromContext?.company_profile[0]
                            ?.pan_front_image,
                        }
                      : require('../../../assets/default-fallback-image.png') // Local fallback image
                  }
                  style={{ width: '100%', height: 100, resizeMode: 'contain' }}
                />
              </View>
              <View style={{ flex: 0.5 }}>
                <Image
                  source={
                    userDataFromContext?.company_profile[0]?.pan_back_image
                      ? {
                          uri: userDataFromContext?.company_profile[0]
                            ?.pan_back_image,
                        }
                      : require('../../../assets/default-fallback-image.png') // Local fallback image
                  }
                  style={{ width: '100%', height: 100, resizeMode: 'contain' }}
                />
              </View>
            </View>

            <View>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                  marginVertical: 10,
                }}
              >
                GST Number
              </Text>
              <View style={styles.input}>
                <Text
                  style={{
                    color: 'black',
                    fontSize: 13,
                    fontFamily: 'Montserrat-Medium',
                    marginVertical: 10,
                  }}
                >
                  {userDataFromContext?.company_profile[0]?.gst_number
                    ? userDataFromContext?.company_profile[0]?.gst_number
                    : 'N/A'}
                </Text>
              </View>
            </View>
            <View>
              <Text
                style={{
                  color: 'black',
                  fontSize: 13,
                  fontFamily: 'Montserrat-Medium',
                  marginVertical: 10,
                }}
              >
                CIN Number
              </Text>
              <View style={styles.input}>
                <Text
                  style={{
                    color: 'black',
                    fontSize: 13,
                    fontFamily: 'Montserrat-Medium',
                    marginVertical: 10,
                  }}
                >
                  {userDataFromContext?.company_profile[0]?.cin_number
                    ? userDataFromContext?.company_profile[0]?.cin_number
                    : 'N/A'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: '#d5d5d5',
    color: 'black',
    fontSize: 14,
    borderRadius: 10,
    fontFamily: 'Montserrat-Medium',
    marginBottom: 5,
    paddingHorizontal: 10,
  },
});

export default UpdateAccount;
