import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  BackHandler,
  Image,
  Modal,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  StatusBar,
  ToastAndroid,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import Octicons from 'react-native-vector-icons/Octicons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import Fontisto from 'react-native-vector-icons/Fontisto';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch } from 'react-redux';
import { clearCart } from '../../state-management/cartSlice';
import { clearServiceCart } from '../../state-management/serviceCartSlice';
import { useAddressContext } from '../../utilities/AddressContext';
import { useUserContext } from '../../utilities/UserContext';
import { clearTechCart } from '../../state-management/technicianSlice';
import { apiUrl } from '../../api-services/api-constants';
import axios from 'axios';
import LinearGradient from 'react-native-linear-gradient';
import Feather from 'react-native-vector-icons/Feather';
import samplevendor from '../../../assets/UserProfile.png';
import THEMECOLOR from '../../utilities/color';
import { useMoodBoardProvider } from '../../utilities/moodBoardContext';
import useBackHandler from '../../utilities/useBackHandler';
import CalendarPicker from 'react-native-calendar-picker';
import { useDateContext } from '../../utilities/DateSelection';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';

function MyProfile({ navigation }) {
  useBackHandler();
  const { userDataFromContext, setUserDataFromContext, clearUserContextData } =
    useUserContext();
  const { setMoodBoardContext, clearMoodBoardContext } = useMoodBoardProvider();
  const [companyProfile, setCompanyProfile] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const { dateSelection } = useDateContext();
  console.log('userDataFromContext===', userDataFromContext);
  const [username, setusername] = useState('');
  const [selectedStartDate, setSelectedStartDate] = useState(null);
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  // Function to open the image library
  const pickImage = () => {
    const options = {
      mediaType: 'photo',
      quality: 1,
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
      } else {
        const uri = response.assets[0].uri;
        setSelectedImage(uri);
      }
    });
  };

  const onDateChange = date => {
    setSelectedStartDate(date);
  };

  const [selectedDate, setSelectedDate] = useState(null);

  const handleDayPress = day => {
    setSelectedDate(day.dateString);
  };

  useEffect(() => {
    if (modalVisible && userDataFromContext?.username) {
      setusername(userDataFromContext?.username);
    } else if (modalVisible && userDataFromContext?.profile_image) {
      setSelectedImage(userDataFromContext?.profile_image);
    }
  }, [modalVisible, userDataFromContext]);

  const updateUser = async () => {
    setIsLoading(true);
    try {
      if (!userDataFromContext || !userDataFromContext?._id) {
        Alert.alert('Error', 'User data not found. Please try again.');
        return;
      }
      if (!username.trim()) {
        Alert.alert('Error', 'Username cannot be empty');
        return;
      }

      // const data = {username};
      const formData = new FormData();
      formData.append('username', username);

      if (selectedImage) {
        formData.append('profile_image', {
          uri: selectedImage,
          type: 'image/jpeg',
          name: 'profile.jpg',
        });
      }

      const response = await axios.put(
        `${apiUrl.BASEURL}${apiUrl.UPDATE_WITH_USERNAME}${userDataFromContext?._id}`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );

      if (response.status === 200) {
        const updatedUser = response.data.data;
        console.log('updatedUser', updatedUser);
        setIsLoading(false);
        Alert.alert('Profile updated successfully');
        // Alert.alert('Success', 'Profile updated successfully');
        setusername('');
        setSelectedImage(null);
        setModalVisible(false);
        // setUserDataFromContext(prev => ({
        //   ...prev,
        //   username: response.data.data.username, // updated username
        //   profile_image: response.data.data.profile_image || prev.profile_image, // preserve existing image
        // }));
        setUserDataFromContext(updatedUser);
      }
    } catch (error) {
      console.error('Error updating user:', error);
      Alert.alert('Update Failed', 'An error occurred while updating');
    } finally {
      setIsLoading(false);
    }
  };

  // useEffect(() => {
  //   const getVendorData = async () => {
  //     try {
  //       const userData = await AsyncStorage.getItem('user');
  //       setUser(userData ? JSON.parse(userData) : null);
  //     } catch (error) {
  //       console.error('Failed to load vendor data', error);
  //     }
  //   };

  //   getVendorData();
  // }, []);

  const handleDelete = () => {
    Alert.alert(
      'Confirm Deletion',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        {
          text: 'No',
          onPress: () => console.log('Deletion cancelled'),
          style: 'cancel',
        },
        {
          text: 'Yes, Delete',
          onPress: async () => {
            try {
              const res = await axios.delete(
                `${apiUrl.BASEURL}${apiUrl.DELETE_PROFILE}${userDataFromContext?._id}`,
              );
              // const res = await axios.delete(`http://192.168.1.64:9000/api/user/delete-profile/${userDataFromContext?._id}`)

              await AsyncStorage.clear();
              clearAllCarts();
              clearUserContextData();
              Alert.alert('Account deleted successfully');
              navigation.navigate('Login');
            } catch (error) {
              console.error('Error deleting profile:', error);
              Alert.alert('Failed to delete account');
            }
          },
          style: 'destructive',
        },
      ],
      { cancelable: false },
    );
  };

  const navigationDecision = () => {
    if (
      userDataFromContext &&
      userDataFromContext?.company_profile &&
      userDataFromContext?.company_profile.length > 0
    ) {
      navigation.navigate('Account');
    }
  };

  const dispatch = useDispatch();

  const clearAllCarts = () => {
    dispatch(clearCart());
    dispatch(clearServiceCart());
    dispatch(clearTechCart());
  };

  const { clearAddressDataContext } = useAddressContext();

  const handleClearContext = () => {
    clearAddressDataContext();
  };

  const clearStoredAddress = async () => {
    try {
      await AsyncStorage.removeItem('address');
      console.log('Stored address removed.');
    } catch (error) {
      console.error('Error removing stored address:', error);
    }
  };

  const handleCreateAsyncValue = ({}) => {
    clearMoodBoardContext();
    Alert.alert('Project Deleted!');
  };

  useEffect(() => {
    const getMoodBoardList = async () => {
      try {
        const moodBoardData = await AsyncStorage.getItem('moodBoard');
        if (moodBoardData) {
          try {
            const parsedData = JSON.parse(moodBoardData);
            setMoodBoardContext(Array.isArray(parsedData) ? parsedData : []);
          } catch (error) {
            console.error('Invalid JSON in AsyncStorage', error);
            await AsyncStorage.removeItem('moodBoard');
          }
        }
      } catch (error) {
        console.error('Failed to load mood board list', error);
      }
    };
    getMoodBoardList();
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await axios.get(`${apiUrl.BASEURL}${apiUrl.GET_PROFILE}`);
      if (res.status === 200) {
        const profile = res.data.profile;
        setCompanyProfile(profile);
      }
    } catch (error) {
      console.error('Failed to fetch teams:', error);
    }
  };

  // const deleteAccount = async () => {
  //   try {
  //     const res = await axios.delete(
  //       `${apiUrl.BASEURL}${apiUrl.DELETE_PROFILE}${userDataFromContext?._id}`,
  //     );
  //     if (res.status === 200) {
  //       Alert.alert('Account Deleted!');
  //       handleCreateAsyncValue();
  //     }
  //   } catch (error) {
  //     console.error('Failed to delete account:', error);
  //   }
  // };

  const handlelogout = () => {
    setIsModalVisible(false);
    ToastAndroid.show('Logging out...', ToastAndroid.SHORT);
    AsyncStorage.clear();
    clearAllCarts();
    clearUserContextData();
    navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <StatusBar translucent barStyle="dark-content" />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View
          style={{
            backgroundColor: '#740781',
            paddingHorizontal: 10,
            paddingVertical: 25,
            height: 130,
          }}
        >
          <View
            style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text
              style={{
                color: 'white',
                fontFamily: 'Montserrat-SemiBold',
                fontSize: 18,
                flex: 0.6,
              }}
            >
              My Account
            </Text>
            <View
              style={{
                flex: 0.6,
                flexDirection: 'row',
                justifyContent: 'flex-end',
              }}
            >
              {/* <TouchableOpacity onPress={() => setIsCalendarVisible(true)}>
                <AntDesign name="calendar" size={20} color="white" />
              </TouchableOpacity> */}
              <TouchableOpacity
                style={{ marginLeft: 10 }}
                onPress={() => navigation.navigate('Notification')}
              >
                <Feather name="bell" size={22} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            backgroundColor: 'white',
            margin: 20,
            padding: 20,
            borderRadius: 10,
            marginTop: -60,
            elevation: 1,
          }}
        >
          <View style={{ flex: 0.2 }}>
            {/* <Image
              source={samplevendor}
              style={{width: 50, height: 50, borderRadius: 50}}
            /> */}
            <View style={{ flex: 0.2 }}>
              <Image
                source={
                  userDataFromContext?.profile_image
                    ? { uri: userDataFromContext?.profile_image }
                    : samplevendor
                }
                style={{ width: 50, height: 50, borderRadius: 10 }}
              />
            </View>
          </View>
          <View style={{ flex: 0.7, marginTop: 5 }}>
            <Text
              style={{
                color: 'black',
                fontFamily: 'Montserrat-SemiBold',
                fontSize: 18,
              }}
            >
              {userDataFromContext?.username}
            </Text>
            <Text
              style={{
                color: '#404040',
                fontFamily: 'Montserrat-Medium',
                fontSize: 11,
              }}
            >
              {userDataFromContext?.email}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setModalVisible(true)}
            style={{ flex: 0.1, justifyContent: 'center' }}
          >
            <Feather name="edit" color="black" size={25} />
          </TouchableOpacity>
        </View>

        <View
          style={{
            paddingHorizontal: 10,
            backgroundColor: 'white',
          }}
        >
          <View>
            <Text
              style={{
                color: '#595959',
                fontFamily: 'Montserrat-SemiBold',
                fontSize: 12,
                marginBottom: 10,
                marginTop: 20,
              }}
            >
              YOUR INFORMATION
            </Text>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                // marginBottom: 0,
                alignItems: 'center',
                backgroundColor: 'white',
                padding: 13,
                borderRadius: 10,
              }}
              onPress={navigationDecision}
            >
              <View style={{ flex: 0.2 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    backgroundColor: '#e7e7e7',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 50,
                  }}
                >
                  <FontAwesome5
                    name={'user-alt'}
                    size={16}
                    color={'#737373'}
                    // #737373
                  />
                </View>
              </View>
              <View style={{ flex: 0.9 }}>
                <Text
                  style={{
                    color: '#414141',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 13,
                  }}
                >
                  Profile
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: '#ffa0a030',
                  position: 'absolute',
                  right: 50,
                  // paddingVertical: 2,
                  paddingHorizontal: 5,
                  borderRadius: 5,
                }}
              ></View>
              <View style={{ flex: 0.1 }}>
                <Octicons name={'chevron-right'} size={16} color={'#737373'} />
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                // marginBottom: 20,
                alignItems: 'center',
                backgroundColor: 'white',
                padding: 13,
                borderRadius: 10,
              }}
              onPress={() => {
                navigation.navigate('MyTickets');
              }}
            >
              <View style={{ flex: 0.2 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    backgroundColor: '#e7e7e7',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 50,
                  }}
                >
                  <FontAwesome6 name={'ticket'} size={16} color={'#737373'} />
                </View>
              </View>
              <View style={{ flex: 0.9 }}>
                <Text
                  style={{
                    color: '#414141',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 13,
                  }}
                >
                  My Tickets
                </Text>
              </View>
              <View style={{ flex: 0.1 }}>
                <Octicons name={'chevron-right'} size={16} color={'#737373'} />
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                marginBottom: 20,
                alignItems: 'center',
                backgroundColor: 'white',
                padding: 13,
                borderRadius: 10,
              }}
              onPress={() => {
                navigation.navigate('Favourites');
              }}
            >
              <View style={{ flex: 0.2 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    backgroundColor: '#e7e7e7',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 50,
                  }}
                >
                  <Octicons
                    name={'heart'}
                    size={16}
                    color={'#737373'}
                    // #737373
                  />
                </View>
              </View>
              <View style={{ flex: 0.9 }}>
                <Text
                  style={{
                    color: '#414141',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 13,
                  }}
                >
                  Wishlist
                </Text>
              </View>
              <View style={{ flex: 0.1 }}>
                <Octicons name={'chevron-right'} size={16} color={'#737373'} />
              </View>
            </TouchableOpacity>
          </View>
          <View>
            <Text
              style={{
                color: '#595959',
                fontFamily: 'Montserrat-SemiBold',
                fontSize: 12,
                marginBottom: 20,
              }}
            >
              OTHER INFORMATION
            </Text>

            <TouchableOpacity
              onPress={() => navigation.navigate('Aboutus')}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: 'white',
                padding: 13,
                borderRadius: 10,
              }}
            >
              <View style={{ flex: 0.2 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    backgroundColor: '#e7e7e7',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 50,
                  }}
                >
                  <FontAwesome6
                    name={'circle-exclamation'}
                    size={16}
                    color={'#737373'}
                  />
                </View>
              </View>
              <View style={{ flex: 0.9 }}>
                <Text
                  style={{
                    color: '#414141',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 14,
                  }}
                >
                  About us
                </Text>
              </View>
              <View style={{ flex: 0.1 }}>
                <Octicons name={'chevron-right'} size={16} color={'#737373'} />
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flexDirection: 'row',

                alignItems: 'center',
                backgroundColor: 'white',
                padding: 13,
                borderRadius: 10,
              }}
              onPress={() => navigation.navigate('PrivacyPolicy')}
            >
              <View style={{ flex: 0.2 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    backgroundColor: '#e7e7e7',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 50,
                  }}
                >
                  <Fontisto name={'locked'} size={16} color={'#737373'} />
                </View>
              </View>
              <View style={{ flex: 0.9 }}>
                <Text
                  style={{
                    color: '#414141',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 13,
                  }}
                >
                  Privacy policy
                </Text>
              </View>
              <View style={{ flex: 0.1 }}>
                <Octicons name={'chevron-right'} size={16} color={'#737373'} />
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flexDirection: 'row',

                alignItems: 'center',
                backgroundColor: 'white',
                padding: 13,
                borderRadius: 10,
              }}
              onPress={() =>
                navigation.navigate('HelpCentre', {
                  profileData: companyProfile,
                })
              }
            >
              <View style={{ flex: 0.2 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    backgroundColor: '#e7e7e7',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 50,
                  }}
                >
                  <MaterialCommunityIcons
                    name={'face-agent'}
                    size={16}
                    color={'#737373'}
                  />
                </View>
              </View>
              <View style={{ flex: 0.9 }}>
                <Text
                  style={{
                    color: '#414141',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 13,
                  }}
                >
                  Help centre
                </Text>
              </View>
              <View style={{ flex: 0.1 }}>
                <Octicons name={'chevron-right'} size={16} color={'#737373'} />
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flexDirection: 'row',

                alignItems: 'center',
                backgroundColor: 'white',
                padding: 13,
                borderRadius: 10,
              }}
              onPress={() => navigation.navigate('TermsCondition')}
            >
              <View style={{ flex: 0.2 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    backgroundColor: '#e7e7e7',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 50,
                  }}
                >
                  <FontAwesome5
                    name={'clipboard-list'}
                    size={16}
                    color={'#737373'}
                  />
                </View>
              </View>
              <View style={{ flex: 0.9 }}>
                <Text
                  style={{
                    color: '#414141',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 13,
                  }}
                >
                  Terms & Condition
                </Text>
              </View>
              <View style={{ flex: 0.1 }}>
                <Octicons name={'chevron-right'} size={16} color={'#737373'} />
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('FAQ')}
              style={{
                flexDirection: 'row',
                // marginBottom: 20,
                alignItems: 'center',
                backgroundColor: 'white',
                padding: 13,
                borderRadius: 10,
              }}
            >
              <View style={{ flex: 0.2 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    backgroundColor: '#e7e7e7',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 50,
                  }}
                >
                  <MaterialCommunityIcons
                    name={'chat-question'}
                    size={16}
                    color={'#737373'}
                  />
                </View>
              </View>
              <View style={{ flex: 0.9 }}>
                <Text
                  style={{
                    color: '#414141',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 13,
                  }}
                >
                  FAQ
                </Text>
              </View>
              <View style={{ flex: 0.1 }}>
                <Octicons name={'chevron-right'} size={16} color={'#737373'} />
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleDelete}
              style={{
                flexDirection: 'row',
                // marginBottom: 20,
                alignItems: 'center',
                backgroundColor: 'white',
                padding: 13,
                borderRadius: 10,
              }}
            >
              <View style={{ flex: 0.2 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    backgroundColor: '#e7e7e7',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 50,
                  }}
                >
                  <Feather name="user-minus" size={16} color={'#737373'} />
                </View>
              </View>
              <View style={{ flex: 0.9 }}>
                <Text
                  style={{
                    color: '#414141',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 13,
                  }}
                >
                  Delete Account
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsModalVisible(true)}
              // onPress={handlelogout}

              style={{
                flexDirection: 'row',
                // marginBottom: 20,
                alignItems: 'center',
                backgroundColor: 'white',
                padding: 13,
                borderRadius: 10,
              }}
            >
              <View style={{ flex: 0.2 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    backgroundColor: '#e7e7e7',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 50,
                  }}
                >
                  <FontAwesome6
                    name={'power-off'}
                    size={16}
                    color={'#737373'}
                  />
                </View>
              </View>
              <View style={{ flex: 0.9 }}>
                <Text
                  style={{
                    color: '#414141',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 13,
                  }}
                >
                  Logout
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ backgroundColor: 'white', paddingVertical: 50 }}>
          <Text
            style={{
              fontFamily: 'Montserrat-Bold',
              color: '#a9a9a9',
              fontSize: 18,
              textAlign: 'center',
            }}
          >
            Nithyaevent{' '}
          </Text>
          <Text
            style={{
              fontFamily: 'Montserrat-Regular',
              color: '#a9a9a9',
              fontSize: 13,
              textAlign: 'center',
            }}
          >
            {companyProfile.footer_text}
          </Text>
        </View>
        {/* EDIT PROFILE */}
        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Edit Profile</Text>

              <View>
                <Text style={styles.modalText}>Name</Text>
                <TextInput
                  // placeholder="Please Enter Adult"
                  style={styles.input}
                  value={username}
                  onChangeText={text => setusername(text)}
                />
              </View>

              <View style={{ marginVertical: 15 }}>
                <Text style={styles.modalText}>Profile Image</Text>
                <TouchableOpacity
                  onPress={pickImage}
                  style={{
                    borderWidth: 1,
                    borderColor: '#d4d4d4',
                    padding: 10,
                    borderRadius: 8,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  {selectedImage ? (
                    <Image
                      source={{ uri: selectedImage }}
                      style={{ width: 80, height: 80 }}
                    />
                  ) : (
                    <Feather name="upload-cloud" size={30} color="#999" />
                  )}
                  <Text
                    style={{
                      marginTop: 10,
                      color: '#777',
                      fontFamily: 'Montserrat-Medium',
                    }}
                  >
                    {selectedImage ? 'Change Image' : 'Upload Image'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-evenly',
                  alignItems: 'center',
                }}
              >
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={[styles.closeButton, { backgroundColor: '#8b8b8b' }]}
                >
                  <Text style={styles.closeButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={isLoading ? null : updateUser}
                  style={[
                    styles.closeButton,
                    { backgroundColor: THEMECOLOR.mainColor },
                  ]}
                >
                  <Text style={styles.closeButtonText}>
                    {isLoading ? 'Updating...' : 'Update'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          transparent={true}
          animationType="slide"
          visible={isCalendarVisible}
          onRequestClose={() => setIsCalendarVisible(false)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
            }}
          >
            <View
              style={{
                width: '100%',
                backgroundColor: 'white',
                padding: 20,
                borderRadius: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: 'Montserrat-Bold',
                  color: 'black',
                  marginBottom: 10,
                  textAlign: 'center',
                }}
              >
                Selected Event Date
              </Text>
              <View
                style={{ position: 'relative', marginTop: 10 }}
                pointerEvents="box-none"
              >
                <CalendarPicker
                  selectedStartDate={new Date(dateSelection.startDate)}
                  selectedEndDate={new Date(dateSelection.endDate)}
                  selectedDayColor={THEMECOLOR.mainColor}
                  selectedDayTextColor="white"
                  todayBackgroundColor="white"
                  previousTitle="<"
                  nextTitle=">"
                  previousTitleStyle={{ color: 'black', fontSize: 18 }}
                  nextTitleStyle={{ color: 'black', fontSize: 18 }}
                  textStyle={{
                    color: 'black',
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 12,
                  }}
                  allowRangeSelection={true}
                  onDateChange={() => {}}
                />
                <View
                  pointerEvents="box-only"
                  style={{
                    position: 'absolute',
                    top: 60,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'transparent',
                    zIndex: 1,
                  }}
                />
              </View>

              <TouchableOpacity
                style={{
                  backgroundColor: THEMECOLOR.mainColor,
                  padding: 10,
                  borderRadius: 10,
                  width: '100%',
                  marginTop: 10,
                }}
                onPress={() => setIsCalendarVisible(false)}
              >
                <Text
                  style={{
                    color: 'white',
                    fontFamily: 'Montserrat-SemiBold',
                    textAlign: 'center',
                    fontSize: 14,
                  }}
                >
                  Close
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal
          visible={isModalVisible}
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }}
          transparent={true}
        >
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
            }}
          >
            <View
              style={{
                width: '80%',
                backgroundColor: 'white',
                padding: 20,
                borderRadius: 10,
                // margin: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontFamily: 'Montserrat-SemiBold',
                  color: 'black',
                  marginTop: 10,
                  marginBottom: 10,
                }}
              >
                Confirm Logout
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: 'Montserrat-Medium',
                  color: 'black',
                  marginBottom: 20,
                }}
              >
                Are you sure want to Logout?
              </Text>
              <View
                style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}
              >
                <TouchableOpacity
                  style={{
                    marginHorizontal: 5,
                    marginVertical: 10,
                  }}
                  onPress={() => setIsModalVisible(false)}
                >
                  <Text
                    style={{
                      fontSize: 15,
                      fontFamily: 'Montserrat-SemiBold',
                      color: 'black',
                      backgroundColor: '#f0f0f0',
                      paddingHorizontal: 20,
                      paddingVertical: 10,
                      borderRadius: 5,
                    }}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    marginHorizontal: 5,
                    marginVertical: 10,
                    backgroundColor: THEMECOLOR.mainColor,
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                    borderRadius: 5,
                  }}
                  onPress={handlelogout}
                >
                  <Text
                    style={{
                      fontSize: 15,
                      fontFamily: 'Montserrat-SemiBold',
                      color: 'white',
                    }}
                  >
                    Yes! Confirm
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
  },
  modalTitle: {
    fontSize: 14,
    fontFamily: 'Montserrat-Bold',
    color: 'black',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 14,
    fontFamily: 'Montserrat-SemiBold',
    color: 'black',
    marginBottom: 10,
  },
  closeButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 25,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 13,
    fontFamily: 'Montserrat-SemiBold',
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: 'lightgrey',
    borderRadius: 5,
    backgroundColor: 'white',
    color: 'black',
    marginBottom: 10,
    fontFamily: 'Montserrat-Medium',
    paddingLeft: 15,
    height: 45,
  },
});
export default MyProfile;
