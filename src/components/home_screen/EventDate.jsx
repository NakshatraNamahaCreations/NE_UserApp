import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import moment from 'moment';
import THEMECOLOR from '../../utilities/color';
import { useDateContext } from '../../utilities/DateSelection';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const deviceWidth = Dimensions.get('window').width;

const EventDate = () => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('checkIn'); // checkIn | checkOut
  const [selectedDates, setSelectedDates] = useState({
    checkIn: '',
    checkOut: '',
  });
  const { dateSelection, setDateSelection } = useDateContext();
  const [loader, setLoader] = useState(false);

  const today = moment().format('YYYY-MM-DD');

  const handleDayPress = day => {
    const date = day.dateString;

    if (activeTab === 'checkIn') {
      setSelectedDates(prev => {
        const newDates = { checkIn: date, checkOut: '' };
        return newDates;
      });
      // Auto switch to checkout tab
      setActiveTab('checkOut');
    }

    if (activeTab === 'checkOut') {
      if (selectedDates.checkIn) {
        if (moment(date).isSameOrAfter(selectedDates.checkIn)) {
          setSelectedDates({ ...selectedDates, checkOut: date });
        } else {
          // Optional: show error/toast
          setSelectedDates({ ...selectedDates, checkOut: '' });
        }
      }
    }
  };

  const generateMarkedDates = () => {
    const { checkIn, checkOut } = selectedDates;
    const marked = {};

    if (checkIn) {
      marked[checkIn] = {
        customStyles: {
          container: styles.roundDot,
          text: styles.roundText,
        },
      };
    }

    if (checkOut) {
      marked[checkOut] = {
        customStyles: {
          container: styles.roundDot,
          text: styles.roundText,
        },
      };

      // Highlight in-between dates
      const start = moment(checkIn);
      const end = moment(checkOut);
      const diff = end.diff(start, 'days');

      for (let i = 1; i < diff; i++) {
        const date = start.clone().add(i, 'days').format('YYYY-MM-DD');
        marked[date] = {
          customStyles: {
            container: styles.middleDate,
            text: styles.middleText,
          },
        };
      }
    }

    return marked;
  };

  const canApply = selectedDates.checkIn && selectedDates.checkOut;

  const numberOfDays =
    selectedDates.checkIn && selectedDates.checkOut
      ? moment(selectedDates.checkOut).diff(
        moment(selectedDates.checkIn),
        'days',
      ) + 1
      : 0;

  const handleSave = async () => {
    setLoader(true);
    try {
      const start_date = selectedDates.checkIn
        ? moment(selectedDates.checkIn).format('DD-MM-YYYY')
        : moment(selectedDates.checkIn).format('DD-MM-YYYY');
      const end_date = selectedDates.checkOut
        ? moment(selectedDates.checkOut).format('DD-MM-YYYY')
        : moment(selectedDates.checkOut).format('DD-MM-YYYY');

      const finalDates = {
        startDate: start_date,
        endDate: end_date || start_date,
        numberOfDays,
      };
      setDateSelection(finalDates);

      setTimeout(() => {
        navigation.navigate('BottomTab');
        setLoader(false);
      }, 200);
    } catch (error) {
      console.error('Error saving dates:', error);
      setLoader(false);
    }
  };

  // console.log('dateSelection', dateSelection);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <StatusBar translucent barStyle="dark-content" />
      {/* {dateSelection !== null && (
        <TouchableOpacity
          style={{
            marginRight: 10,
            position: 'absolute',
            top: 60,
            right: deviceWidth - 60,
          }}>
          <Ionicons
            onPress={() => navigation.goBack()}
            name="arrow-back"
            color="black"
            size={20}
          />
        </TouchableOpacity>
      )} */}
      <Text
        style={{
          fontSize: 18,
          fontFamily: 'Montserrat-SemiBold',
          marginTop: 30,
          color: 'black',
          textAlign: 'center',
        }}>
        Choose your Event Date
      </Text>
      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'checkIn' && styles.activeTab]}
          onPress={() => setActiveTab('checkIn')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'checkIn' && { color: 'white' },
            ]}>
            Event Start Date
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'checkOut' && styles.activeTab]}
          onPress={() => setActiveTab('checkOut')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'checkOut' && { color: 'white' },
            ]}>
            Event End Date
          </Text>
        </TouchableOpacity>
      </View>

      {/* Calendar */}
      <Calendar
        current={new Date().toISOString().split('T')[0]}
        minDate={today}
        markedDates={generateMarkedDates()}
        onDayPress={handleDayPress}
        markingType={'custom'}
        monthFormat={'yyyy MMM'}
      />

      <View style={styles.summaryContainer}>
        {selectedDates.checkIn && (
          <Text style={styles.dateText}>
            Start Date:{' '}
            {selectedDates.checkIn
              ? moment(selectedDates.checkIn).format('DD-MM-YYYY')
              : '--'}
          </Text>
        )}
        {selectedDates.checkOut && (
          <Text style={styles.dateText}>
            End Date:{' '}
            {selectedDates.checkOut
              ? moment(selectedDates.checkOut).format('DD-MM-YYYY')
              : '--'}
          </Text>
        )}
        {numberOfDays > 0 && (
          <Text style={styles.dateText}>Number of Days: {numberOfDays}</Text>
        )}
        {canApply && (
          <TouchableOpacity
            style={[styles.applyBtn, loader && { opacity: 0.6 }]}
            disabled={loader}
            onPress={!loader ? handleSave : null}>
            {loader ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text
                style={{
                  color: 'white',
                  fontFamily: 'Montserrat-Bold',
                  fontSize: 16,
                }}>
                Confirm
              </Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

export default EventDate;

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  tabContainer: {
    flexDirection: 'row',
    margin: 16,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: THEMECOLOR.mainColor,
  },
  tabText: {
    color: 'black',
    fontSize: 16,
    fontFamily: 'Montserrat-Medium',
  },
  summaryContainer: {
    margin: 20,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    color: 'black',
    marginVertical: 6,
    fontFamily: 'Montserrat-Medium',
  },
  applyBtn: {
    marginTop: 20,
    backgroundColor: THEMECOLOR.mainColor,
    paddingHorizontal: 70,
    paddingVertical: 12,
    borderRadius: 10,
  },
  roundDot: {
    backgroundColor: THEMECOLOR.mainColor,
    borderRadius: 100,
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  roundText: {
    color: 'white',
    fontFamily: 'Montserrat-Medium',
  },
  middleDate: {
    backgroundColor: '#d946ef24',
    borderRadius: 6,
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Montserrat-SemiBold',
    alignSelf: 'center',
  },
  middleText: {
    fontFamily: 'Montserrat-Medium',
    color: 'black',
  },
});
