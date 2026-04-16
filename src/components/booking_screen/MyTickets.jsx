import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native-paper';
import { useUserContext } from '../../utilities/UserContext';
import { apiUrl } from '../../api-services/api-constants';
import axios from 'axios';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import useBackHandler from '../../utilities/useBackHandler';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import THEMECOLOR from '../../utilities/color';
import { SafeAreaView } from 'react-native-safe-area-context';

const MyTickets = () => {
  useBackHandler();
  const navigation = useNavigation();
  const [myTickets, setMyTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const { userDataFromContext } = useUserContext();
  // console.log('userDataFromContext in MyTickets page', userDataFromContext);

  const getMyTicketListings = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_TICKET_BY_USER_ID}${userDataFromContext?._id}`,
      );
      if (res.status === 200) {
        // console.log('res.data in getMyTicketListings', res.data.data);
        // const reverseItem = [...res.data.data].reverse();
        setMyTickets(res.data.data);
      }
    } catch (error) {
      console.log('error', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getMyTicketListings();
  }, [userDataFromContext?._id]);

  // console.log('myTickets', myTickets);

  return (
    <SafeAreaView style={{ height: '100%', backgroundColor: 'white', flex: 1 }}>
      <StatusBar translucent barStyle="dark-content" />

      <View
        style={{
          flexDirection: 'row',
          elevation: 2,
          padding: 15,
          alignItems: 'center',
          // marginTop: 5,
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
            color: 'black',
            fontFamily: 'Montserrat-SemiBold',
          }}
        >
          My Tickets
        </Text>
      </View>

      {loading ? (
        <View style={styles.overlay}>
          <ActivityIndicator size="small" color={THEMECOLOR.mainColor} />
        </View>
      ) : myTickets.length === 0 ? (
        <Text
          style={{
            fontSize: 15,
            color: '#adadad',
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
            marginTop: 100,
          }}
        >
          <FontAwesome6 name={'ticket'} size={16} color={'#adadad'} /> No
          tickets created
        </Text>
      ) : (
        <FlatList
          data={myTickets}
          keyExtractor={item => item._id}
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 10, paddingBottom: 30 }}
          showsVerticalScrollIndicator={true}
          initialNumToRender={10}
          removeClippedSubviews={true}
          renderItem={({ item: ele }) => (
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('TicketDetails', { ticketId: ele._id });
              }}
              style={{
                marginBottom: 3,
                borderRadius: 10,
                padding: 15,
                backgroundColor: '#f5f5f5',
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  color: 'black',
                  fontFamily: 'Montserrat-SemiBold',
                }}
              >
                Ticket Id: #{ele._id}
              </Text>
              <View style={{ marginTop: 5 }}>
                <Text
                  style={{
                    fontSize: 12,
                    color: 'black',
                    fontFamily: 'Montserrat-Medium',
                  }}
                >
                  {ele.ticket_reason}
                </Text>
              </View>
              <View style={{ marginTop: 5, flexDirection: 'row' }}>
                <Text
                  style={{
                    fontSize: 13,
                    flex: 0.5,
                    color:
                      ele.ticket_status === 'Closed'
                        ? '#6c757d'
                        : ele.ticket_status === 'Resolved'
                        ? '#198754'
                        : ele.ticket_status === 'Pending'
                        ? '#0d6efd'
                        : '#ffc107',
                    fontFamily: 'Montserrat-Medium',
                  }}
                >
                  Status: {ele.ticket_status}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    flex: 0.5,
                    color: 'blue',
                    fontFamily: 'Montserrat-Medium',
                  }}
                >
                  {ele.ticket_created_date}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
});

export default MyTickets;
