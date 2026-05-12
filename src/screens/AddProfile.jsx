import {
  ActivityIndicator,
  Alert,
  Animated,
  BackHandler,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
// import * as ImagePicker from 'react-native-image-picker';
// import ImageResizer from 'react-native-image-resizer';
import { Picker } from '@react-native-picker/picker';
// import Entypo from 'react-native-vector-icons/Entypo';
import { apiUrl } from '../api-services/api-constants';
import axios from 'axios';
// import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUserContext } from '../utilities/UserContext';
import DeviceInfo from 'react-native-device-info';
import * as ImagePicker from 'react-native-image-picker';
import ImageResizer from 'react-native-image-resizer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import THEMECOLOR from '../utilities/color';
import { SafeAreaView } from 'react-native-safe-area-context';

const screenHeight = Dimensions.get('window').height;

const AddProfile = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const userData = route.params?.userData || {};
  const { userDataFromContext, setUserDataFromContext } = useUserContext();
  const [selectedCategory, setSelectedCategory] = useState('');
  const [panFrontUri, setPANFrontUri] = useState('');
  const [frontFileName, setFrontFileName] = useState('');
  const [panBackUri, setPanBackUri] = useState('');
  const [backFileName, setBackFileName] = useState('');

  const [companyName, setCompanyName] = useState('');
  const [designation, setDesignation] = useState('');
  const [gstNumber, setGSTNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [cin, setCIN] = useState('');
  const [tardeLisence, setTardeLisence] = useState('');
  const [isResponse, setIsResponse] = useState(false);
  const [gstError, setGstError] = useState('');
  const [panError, setPanError] = useState('');

  const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
  const GST_REGEX =
    /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[A-Z0-9]{1}[Z]{1}[A-Z0-9]{1}$/;

  const isPanValid = value => PAN_REGEX.test(value);
  const isGstValid = value => GST_REGEX.test(value);

  const colorScheme = useColorScheme();

  const companyType = [
    {
      type: 'Private Limited',
    },
    {
      type: 'Partnership & LLP',
    },
    {
      type: 'Proprietorship',
    },
    {
      type: 'Limited',
    },
    {
      type: 'Self/Others',
    },
  ];

  const animatedInput4 = useRef(new Animated.Value(-screenHeight)).current;
  const animatedInput5 = useRef(new Animated.Value(-screenHeight)).current;
  const animatedInput6 = useRef(new Animated.Value(-screenHeight)).current;

  const animatedInput1 = useRef(new Animated.Value(100)).current;
  const animatedInput2 = useRef(new Animated.Value(300)).current;
  const animatedInput3 = useRef(new Animated.Value(300)).current;
  const animatedButton = useRef(new Animated.Value(400)).current;
  const animatedRadio1 = useRef(new Animated.Value(400)).current;

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        return true;
      },
    );

    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    Animated.stagger(200, [
      Animated.timing(animatedInput4, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedInput5, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedInput6, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedInput1, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedInput2, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedInput3, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedButton, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedRadio1, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [
    animatedInput4,
    animatedInput6,
    animatedInput5,
    animatedInput1,
    animatedInput2,
    animatedInput3,
    animatedButton,
    animatedRadio1,
  ]);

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

  const uploadPANFront = () => {
    ImagePicker.launchImageLibrary({ noData: true }, async response => {
      const source = { uri: response.uri };
      if (response.assets) {
        console.log('Gellery image:', response);
        const fileNAME = response.assets[0].fileName;
        const galleryPic = response.assets[0].uri;
        const resizedImageUri = await resizeImage(galleryPic);
        setPANFrontUri(resizedImageUri);
        setFrontFileName(fileNAME);
      }
    });
  };
  const uploadPANBack = () => {
    ImagePicker.launchImageLibrary({ noData: true }, async response => {
      const source = { uri: response.uri };
      if (response.assets) {
        console.log('Gellery image:', response);
        const fileNAME = response.assets[0].fileName;
        const galleryPic = response.assets[0].uri;
        const resizedImageUri = await resizeImage(galleryPic);
        setPanBackUri(resizedImageUri);
        setBackFileName(fileNAME);
      }
    });
  };

  const checkLocationEnabled = async () => {
    try {
      const isLocationEnabled = await DeviceInfo.isLocationEnabled();
      return isLocationEnabled;
    } catch (error) {
      console.error('Error checking location services', error);
      return false;
    }
  };

  const handleAddCompanyProfile = async () => {
    let errorMessage = '';
    if (!selectedCategory) {
      errorMessage = 'Please select a category';
    } else if (!companyName) {
      errorMessage = 'Please enter a company name';
    } else if (selectedCategory !== 'Self/Others' && !designation) {
      errorMessage = 'Please enter a designation';
    } else if (
      [
        'Private Limited',
        'Limited',
        'Proprietorship',
        'Partnership & LLP',
      ].includes(selectedCategory) &&
      !gstNumber
    ) {
      errorMessage = 'GST Number is required.';
    } else if (
      [
        'Private Limited',
        'Limited',
        'Proprietorship',
        'Partnership & LLP',
      ].includes(selectedCategory) &&
      !isGstValid(gstNumber)
    ) {
      errorMessage =
        'Invalid GST Number. Format: 22AAAAA0000A1Z5 (15 chars, uppercase).';
    } else if (
      [
        'Private Limited',
        'Limited',
        'Proprietorship',
        'Partnership & LLP',
      ].includes(selectedCategory) &&
      gstNumber.endsWith('0')
    ) {
      errorMessage = 'GST Number cannot end with 0.';
    } else if (
      [
        'Private Limited',
        'Limited',
        'Proprietorship',
        'Partnership & LLP',
      ].includes(selectedCategory) &&
      !panNumber
    ) {
      errorMessage = 'PAN Number is required.';
    } else if (
      [
        'Private Limited',
        'Limited',
        'Proprietorship',
        'Partnership & LLP',
      ].includes(selectedCategory) &&
      !isPanValid(panNumber)
    ) {
      errorMessage =
        'Invalid PAN Number. Format: ABCDE1234F (10 chars, uppercase).';
    } else if (
      ['Limited', 'Private Limited'].includes(selectedCategory) &&
      !cin
    ) {
      errorMessage = 'CIN is required.';
    } else if (selectedCategory === 'Proprietorship' && !tardeLisence) {
      errorMessage = 'Trade License is required.';
    } else if (selectedCategory !== 'Self/Others' && !panFrontUri) {
      errorMessage = 'Please upload PAN Front';
    } else if (selectedCategory !== 'Self/Others' && !panBackUri) {
      errorMessage = 'Please upload PAN Back';
    }

    if (errorMessage) {
      Alert.alert(errorMessage);
      return;
    }

    // If all fields are valid, proceed with the API call
    setIsResponse(true);
    try {
      const formData = new FormData();
      formData.append('company_type', selectedCategory);
      formData.append('company_name', companyName);
      formData.append('designation', designation);
      formData.append('gst_number', gstNumber);
      formData.append('pan_number', panNumber);
      formData.append('cin_number', cin);
      formData.append('trade_license', tardeLisence);

      // Append PAN front image
      if (panFrontUri) {
        formData.append('pan_front_image', {
          uri: panFrontUri,
          name: frontFileName,
          type: 'image/jpeg', // You can adjust the type based on your image format
        });
      }

      // Append PAN back image
      if (panBackUri) {
        formData.append('pan_back_image', {
          uri: panBackUri,
          name: backFileName,
          type: 'image/jpeg',
        });
      }

      const config = {
        url: `${apiUrl.UPDATE_USER_PROFILE}${
          userDataFromContext !== null ? userDataFromContext?._id : userData._id
        }`,
        method: 'put',
        baseURL: apiUrl.BASEURL,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        data: formData,
      };

      const response = await axios(config);
      if (response.status === 200) {
        Alert.alert(
          response.data.success || 'Company Details Added Successfully!',
        );
        const userData = response.data.data;
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        setUserDataFromContext(userData);
        const isLocationEnabled = await checkLocationEnabled();
        if (isLocationEnabled) {
          navigation.navigate('Enable Location');
          // ,......
          // navigation.navigate('Calender');
          // navigation.navigate('BottomTab');
        } else {
          navigation.navigate('Enable Location');
        }
      }
    } catch (error) {
      console.log('Unknown error:', error);
      if (error.response && error.response.data) {
        Alert.alert('Error', error.response.data.message);
      } else {
        Alert.alert('Error', 'An unknown error occurred');
        console.log(error);
      }
    } finally {
      setIsResponse(false);
    }
  };
  const doNotAllowSpecialCharacters = name => {
    return name.replace(/[^a-zA-Z0-9\s]/g, '');
  };
  const removeSpaceAndSpecialCharacters = char => {
    return char.replace(/[^a-zA-Z0-9]/g, '');
  };
  const asterisk = () => <Text style={{ color: '#f44336' }}>*</Text>;
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent barStyle="dark-content" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        <View style={styles.animatedView}>
          <Text style={styles.title}>Company Details</Text>
          <Text
            style={{
              color: '#757575',
              fontSize: 15,
              textAlign: 'left',
              fontFamily: 'Montserrat-Medium',
              marginTop: 10,
            }}
          >
            Fill in your details below to get started on a seamless shopping
            experience.
          </Text>
        </View>
        <View style={[styles.animatedView, { marginTop: 10 }]}>
          <Text style={styles.inputLable}>Company Type {asterisk()}</Text>
          <View
            style={{
              borderWidth: 1,
              borderColor: '#D9D9D9',
              borderRadius: 10,
              overflow: 'hidden',
              marginBottom: 5,
            }}
          >
            <Picker
              selectedValue={selectedCategory}
              // itemStyle={{backgroundColor: 'black'}}
              style={{
                height: 50,
                width: '100%',
                color: 'black',
                fontFamily: 'Montserrat-Medium',
                backgroundColor: 'white',
              }}
              onValueChange={itemValue => {
                if (itemValue !== selectedCategory) {
                  setSelectedCategory(itemValue);
                }
              }}
            >
              <Picker.Item
                label="---Select---"
                value=""
                style={{
                  fontSize: 14,
                  fontFamily: 'Montserrat-Medium',
                  // letterSpacing: 1,
                  color: colorScheme === 'dark' ? 'white' : '#757575',
                }}
              />
              {companyType.map((item, index) => (
                <Picker.Item
                  key={index}
                  label={item.type}
                  value={item.type}
                  style={{
                    color: colorScheme === 'dark' ? 'white' : 'black',
                    fontSize: 14,
                    fontFamily: 'Montserrat-Regular',
                    // letterSpacing: 1,
                  }}
                />
              ))}
            </Picker>
            {/* <View style={{position: 'absolute', right: 20, top: 16}}>
            <Entypo name="chevron-down" size={20} color="black" />
          </View> */}
          </View>
        </View>
        <View style={styles.animatedView}>
          <Text style={styles.inputLable}>Name {asterisk()}</Text>
          <TextInput
            style={styles.input}
            placeholder="Name"
            placeholderTextColor="gray"
            value={companyName}
            onChangeText={name => {
              const characters = doNotAllowSpecialCharacters(name);
              setCompanyName(characters);
            }}
          />
        </View>
        {selectedCategory !== 'Self/Others' ? (
          <View style={styles.animatedView}>
            <Text style={styles.inputLable}>Designation {asterisk()}</Text>
            <TextInput
              style={styles.input}
              placeholder="Designation"
              placeholderTextColor="gray"
              value={designation}
              onChangeText={des => {
                const characters = doNotAllowSpecialCharacters(des);
                setDesignation(characters);
              }}
            />
          </View>
        ) : null}
        {selectedCategory !== 'Self/Others' && (
          <>
            <Text style={styles.inputLable}>TDS {asterisk()}</Text>
            <View style={styles.animatedView}>
              <TextInput
                style={[styles.input, { backgroundColor: '#e3e3e3' }]}
                // placeholder="TDS *"
                // placeholderTextColor="gray"
                value="2"
                editable={false}
              />
            </View>
          </>
        )}
        {(selectedCategory === 'Private Limited' ||
          selectedCategory === 'Limited' ||
          selectedCategory === 'Proprietorship' ||
          selectedCategory === 'Partnership & LLP') && (
          <View style={styles.animatedView}>
            <Text style={styles.inputLable}>GST Number {asterisk()}</Text>
            <TextInput
              style={[styles.input]}
              placeholder="GST Number (e.g., 22AAAAA0000A1Z5)"
              placeholderTextColor="gray"
              value={gstNumber}
              maxLength={15}
              autoCapitalize="characters"
              autoCorrect={false}
              onChangeText={gst => {
                let characters =
                  removeSpaceAndSpecialCharacters(gst).toUpperCase();
                if (characters.length === 15 && characters.endsWith('0')) {
                  characters = characters.slice(0, 14);
                }
                setGSTNumber(characters);
                if (!characters) {
                  setGstError('');
                } else if (
                  characters.length === 15 &&
                  !isGstValid(characters)
                ) {
                  setGstError('Invalid GST format.');
                } else if (characters.length < 15) {
                  setGstError('GST must be 15 characters.');
                } else {
                  setGstError('');
                }
              }}
            />
            {gstError ? (
              <Text style={styles.fieldError}>{gstError}</Text>
            ) : null}
          </View>
        )}
        {(selectedCategory === 'Private Limited' ||
          selectedCategory === 'Limited' ||
          selectedCategory === 'Proprietorship' ||
          selectedCategory === 'Partnership & LLP') && (
          <View style={styles.animatedView}>
            <Text style={styles.inputLable}>PAN Number {asterisk()}</Text>
            <TextInput
              style={[styles.input]}
              placeholder="PAN Number (e.g., ABCDE1234F)"
              placeholderTextColor="gray"
              maxLength={10}
              value={panNumber}
              autoCapitalize="characters"
              autoCorrect={false}
              onChangeText={pan => {
                const characters =
                  removeSpaceAndSpecialCharacters(pan).toUpperCase();
                setPanNumber(characters);
                if (!characters) {
                  setPanError('');
                } else if (
                  characters.length === 10 &&
                  !isPanValid(characters)
                ) {
                  setPanError('Invalid PAN format.');
                } else if (characters.length < 10) {
                  setPanError('PAN must be 10 characters.');
                } else {
                  setPanError('');
                }
              }}
            />
            {panError ? (
              <Text style={styles.fieldError}>{panError}</Text>
            ) : null}
          </View>
        )}
        {(selectedCategory === 'Private Limited' ||
          selectedCategory === 'Limited' ||
          selectedCategory === 'Proprietorship' ||
          selectedCategory === 'Partnership & LLP') && (
          <>
            <View
              style={{
                marginVertical: 5,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: '#1E1E1E',
                  fontSize: 12,
                  textAlign: 'left',
                  fontFamily: 'Montserrat-SemiBold',
                  marginVertical: 10,
                  flex: 0.5,
                }}
              >
                PAN Front Image {asterisk()}
              </Text>
              <TouchableOpacity onPress={uploadPANFront}>
                <Text
                  style={{
                    color: 'black',
                    fontSize: 12,
                    fontFamily: 'Montserrat-SemiBold',
                  }}
                >
                  {frontFileName ? (
                    frontFileName
                  ) : (
                    <>
                      <Feather name="upload" size={20} color="black" /> Upload
                      Image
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
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  textAlign: 'left',
                  fontFamily: 'Montserrat-SemiBold',
                  marginVertical: 10,
                  flex: 0.6,
                  color: '#1E1E1E',
                }}
              >
                PAN Back Image {asterisk()}
              </Text>
              <TouchableOpacity onPress={uploadPANBack}>
                <Text
                  style={{
                    color: 'black',
                    fontSize: 12,
                    marginLeft: 5,
                    fontFamily: 'Montserrat-SemiBold',
                  }}
                >
                  {backFileName ? (
                    backFileName
                  ) : (
                    <>
                      <Feather name="upload" size={20} color="black" /> Upload
                      Image
                    </>
                  )}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
        {(selectedCategory === 'Limited' ||
          selectedCategory === 'Private Limited') && (
          <View style={styles.animatedView}>
            <Text
              style={{
                fontSize: 14,
                textAlign: 'left',
                fontFamily: 'Montserrat-SemiBold',
                marginVertical: 10,
                flex: 0.6,
                color: '#1E1E1E',
              }}
            >
              CIN Number {asterisk()}
            </Text>
            <TextInput
              style={[styles.input]}
              placeholder="CIN Number"
              placeholderTextColor="gray"
              maxLength={21}
              value={cin}
              onChangeText={cin => {
                const characters = removeSpaceAndSpecialCharacters(cin);
                setCIN(characters);
              }}
            />
          </View>
        )}
        {selectedCategory === 'Proprietorship' && (
          <View style={styles.animatedView}>
            <Text
              style={{
                fontSize: 14,
                textAlign: 'left',
                fontFamily: 'Montserrat-SemiBold',
                marginVertical: 10,
                flex: 0.6,
                color: '#1E1E1E',
              }}
            >
              Trade License {asterisk()}
            </Text>
            <TextInput
              style={[styles.input]}
              placeholder="Trade License"
              placeholderTextColor="gray"
              value={tardeLisence}
              onChangeText={license => {
                const characters = removeSpaceAndSpecialCharacters(license);
                setTardeLisence(characters);
              }}
            />
          </View>
        )}
        <View style={styles.animatedView}>
          <TouchableOpacity
            style={{
              backgroundColor: THEMECOLOR.mainColor,
              paddingTop: 10,
              paddingBottom: 10,
              borderRadius: 10,
              justifyContent: 'center',
              alignItems: 'center',
              height: 50,
              marginTop: 16,
              marginBottom: 20,
            }}
            onPress={
              // () => navigation.navigate('Enable Location')
              isResponse ? null : handleAddCompanyProfile
            }
          >
            {isResponse ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text
                style={{
                  color: THEMECOLOR.mainTextColor,
                  fontSize: 15,
                  fontFamily: 'Montserrat-SemiBold',
                }}
              >
                Submit
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 15,
  },
  title: {
    color: 'black',
    fontSize: 20,
    textAlign: 'left',
    fontFamily: 'Montserrat-Bold',
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 10,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
    fontSize: 14,
    // marginBottom: 5,
    paddingHorizontal: 15,
    borderColor: '#D9D9D9',
    borderWidth: 1,
    marginTop: 5,
    paddingVertical: 15,
    height: 50,
  },
  inputLable: {
    color: '#1E1E1E',
    fontSize: 14,
    textAlign: 'left',
    fontFamily: 'Montserrat-SemiBold',
    marginVertical: 5,
  },
  animatedView: {
    // marginBottom: 16, // Adjust spacing between animated elements
    // marginBottom: 5,
  },
  fieldError: {
    color: '#f44336',
    fontSize: 12,
    fontFamily: 'Montserrat-Medium',
    marginTop: 4,
  },
});
