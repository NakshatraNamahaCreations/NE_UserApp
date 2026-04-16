import {
  View,
  Text,
  Alert,
  TouchableOpacity,
  BackHandler,
  Dimensions,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import React, { useEffect, useState } from 'react';
// import {Calendar} from 'react-native-calendars';
import moment from 'moment';
import { useDateContext } from '../../utilities/DateSelection';
import { useNavigation } from '@react-navigation/native';
import THEMECOLOR from '../../utilities/color';
import CalendarPicker from 'react-native-calendar-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

const deviceWidth = Dimensions.get('window').width;

const CalenderDisplay = () => {
  const navigation = useNavigation();
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [isCalendarVisible, setIsCalendarVisible] = useState(true);
  const [disabledDate, setDisabledDate] = useState({});
  const { dateSelection, setDateSelection } = useDateContext();
  // console.log('dateSelection', dateSelection);
  const [isLoading, setIsLoading] = useState(false);

  const todayDate = new Date();
  const todayFormatted = moment().format('DD-MM-YYYY');
  const today = moment().format('DD-MM-YYYY');
  // console.log('todayDate', today);

  const calculateDisabledDates = () => {
    let disabledDates = {};
    let date = moment().subtract(1, 'year'); // Start from yesterday

    // Loop to disable all dates before today
    while (date.isBefore(today, 'day')) {
      disabledDates[date.format('DD-MM-YYYY')] = {
        disabled: true,
        disableTouchEvent: true,
        color: '#f3f3f3', // Gray color for past dates
      };
      date = date.add(1, 'days'); // Move to the next day
    }
    return disabledDates;
  };

  useEffect(() => {
    const disabledDates = calculateDisabledDates();
    setDisabledDate(disabledDates);
  }, []);

  const handleDayPress = date => {
    if (!date) return;
    const formattedDay = moment(date).format('DD-MM-YYYY');

    if (!startDate || (startDate && endDate)) {
      setStartDate(formattedDay);
      setEndDate(null);
    } else if (startDate && !endDate) {
      if (moment(formattedDay).isAfter(startDate)) {
        setEndDate(formattedDay);
      } else {
        setStartDate(formattedDay);
        setEndDate(null);
      }
    }
  };

  const getMarkedDates = () => {
    let markedDates = {};

    if (startDate) {
      markedDates[startDate] = {
        startingDay: true,
        color: THEMECOLOR.mainColor,
        textColor: 'white',
      };
    }

    if (endDate) {
      markedDates[endDate] = {
        endingDay: true,
        color: THEMECOLOR.mainColor,
        textColor: 'white',
      };
    }

    if (startDate && endDate) {
      let currentDate = new Date(startDate);
      let endDateObj = new Date(endDate);

      while (currentDate <= endDateObj) {
        let dateString = currentDate.toISOString().split('T')[0];
        if (dateString !== startDate && dateString !== endDate) {
          markedDates[dateString] = {
            color: '#E879F9',
            textColor: 'white',
          };
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }
    }

    // Highlight current date
    markedDates[todayFormatted] = {
      customStyles: {
        container: {
          backgroundColor: THEMECOLOR.mainColor,
          borderRadius: 5,
        },
        text: {
          color: 'white',
          fontWeight: 'bold',
        },
      },
    };

    return markedDates;
  };

  const getNumberOfSelectedDates = (startDate, endDate) => {
    if (!startDate) {
      return 0;
    }

    // Use moment to parse the date correctly
    const start = moment(startDate, 'DD-MM-YYYY').startOf('day');
    const end = endDate ? moment(endDate, 'DD-MM-YYYY').startOf('day') : start;

    const diffDays = end.diff(start, 'days');

    return diffDays === 0 ? 1 : diffDays + 1;
  };

  const numberOfDays = getNumberOfSelectedDates(startDate, endDate);

  const handleSave = async () => {
    if (!startDate) {
      Alert.alert('Message', 'Please select a date');
      return;
    }
    setIsLoading(true)
    try {
      const selectedDates = {
        startDate,
        endDate: endDate || startDate,
        numberOfDays,
      };
      console.log("selectedDates inside handleSave", selectedDates);

      setDateSelection(selectedDates);
      setIsCalendarVisible(false);
      setTimeout(() => {
        navigation.navigate('BottomTab');
      }, 500);
    } catch (error) {
      console.error('Error saving dates:', error);
      Alert.alert('Error', 'Something went wrong.');
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <StatusBar translucent barStyle="dark-content" />
      <View style={{ margin: 15 }}>
        <View
          style={{
            backgroundColor: 'white',
            padding: 20,
            borderRadius: 10,
            alignItems: 'center',
          }}>
          {dateSelection !== null && (
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{
                marginRight: 10,
                position: 'absolute',
                top: 25,
                right: deviceWidth - 60,
              }}>
              <Ionicons name="arrow-back" color="black" size={20} />
            </TouchableOpacity>
          )}
          <Text
            style={{
              fontSize: 18,
              fontFamily: 'Montserrat-SemiBold',
              marginBottom: 20,
              color: 'black',
            }}>
            Choose your Event Date
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {startDate && (
              <View
                style={{
                  backgroundColor: '#efeff0',
                  marginBottom: 10,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 5,
                  marginRight: 10,
                }}>
                <Text
                  style={{
                    color: THEMECOLOR.mainColor,
                    fontFamily: 'Montserrat-Medium',
                    textAlign: 'center',
                    fontSize: 12,
                  }}>
                  {startDate}
                  {endDate ? ` - ${endDate}` : ''}
                </Text>
              </View>
            )}

            {numberOfDays > 0 && (
              <View
                style={{
                  backgroundColor: '#efeff0',
                  marginBottom: 10,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 5,
                }}>
                <Text
                  style={{
                    color: THEMECOLOR.mainColor,
                    fontFamily: 'Montserrat-Medium',
                    fontSize: 12,
                    textAlign: 'center',
                  }}>
                  {numberOfDays} {numberOfDays > 1 ? 'days' : 'day'}
                </Text>
              </View>
            )}
          </View>
        </View>

        <CalendarPicker
          onDateChange={handleDayPress}
          minDate={todayDate} // Disables past dates
          selectedDayColor={THEMECOLOR.mainColor}
          selectedDayTextColor="white"
          todayBackgroundColor="#ffeb3b"
          customDatesStyles={getMarkedDates()}
          todayTextStyle={{
            color: 'black',
            fontSize: 15,
            fontFamily: 'Montserrat-Medium',
          }}
          textStyle={{
            color: 'black',
            fontSize: 15,
            fontFamily: 'Montserrat-Medium',
          }}
          disabledDatesTextStyle={{
            color: 'grey',
            fontSize: 15,
            fontFamily: 'Montserrat-Medium',
          }}
          allowRangeSelection={true}
          previousTitle="<"
          nextTitle=">"
          previousTitleStyle={{ color: 'black', fontSize: 18 }}
          nextTitleStyle={{ color: 'black', fontSize: 18 }}
        />
        <TouchableOpacity
          style={{
            backgroundColor: THEMECOLOR.mainColor,
            padding: 10,
            borderRadius: 10,
            marginHorizontal: 20,
            marginTop: 10,
          }}
          onPress={!isLoading ? handleSave : null}>
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" /> // ✅ visible on colored bg
          ) : (
            <Text
              style={{
                color: THEMECOLOR.mainTextColor,
                fontFamily: 'Montserrat-Bold',
                textAlign: 'center',
                fontSize: 14,
              }}
            >
              Confirm
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CalenderDisplay;
