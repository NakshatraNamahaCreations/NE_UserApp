import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { apiUrl } from '../../api-services/api-constants';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import THEMECOLOR from '../../utilities/color';
// import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

const TicketDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const ticketId = route.params.ticketId;
  const [loading, setLoading] = useState(false);
  const [ticketDetails, setTicketDetails] = useState({});
  const getTicketdDetails = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_TICKET_BY_TICKET_ID}${ticketId}`,
      );
      if (res.status === 200) {
        setTicketDetails(res.data.data);
      }
    } catch (error) {
      console.log('error', error);
    } finally {
      setLoading(false);
    }
  };
  console.log('ticketDetails', ticketDetails);

  useEffect(() => {
    getTicketdDetails();
  }, [ticketId]);

  if (loading) {
    return (
      <View
        style={{ 
          justifyContent: 'center',
          alignItems: 'center', 
        }}
      >
        <Text>Loading...</Text>
        <ActivityIndicator size="small" color={THEMECOLOR.mainColor} />
      </View>
    );
  }
  return (
    <SafeAreaView style={{ height: '100%', backgroundColor: 'white', flex: 1 }}>
      <StatusBar translucent barStyle="dark-content" />

      <View
        style={{
          flexDirection: 'row',
          elevation: 2,
          padding: 15,
          alignItems: 'center', 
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
            fontWeight: '600',
          }}
        >
          Ticket Details
        </Text>
      </View>

      <ScrollView style={{ padding: 10 }}>
        <View>
          <View style={styles.rowDef}>
            <Text style={styles.textBold}>Ticket ID</Text>
            <Text style={styles.textMedium}> #{ticketId}</Text>
          </View>
          <View style={styles.rowDef}>
            <Text style={styles.textBold}>Product Name</Text>
            <Text style={styles.textMedium}>
              {ticketDetails?.product_name || 'N/A'}
            </Text>
          </View>
          <View style={styles.rowDef}>
            <Text style={styles.textBold}>Reason</Text>
            <Text style={styles.textMedium}>
              {ticketDetails?.ticket_reason || 'N/A'}
            </Text>
          </View>
          <View style={styles.rowDef}>
            <Text style={styles.textBold}>Attachments</Text>
            <Image
              source={{ uri: ticketDetails?.attachment_file || '' }}
              style={styles.productImage}
            />
          </View>
          <View style={styles.rowDef}>
            <Text style={styles.textBold}>Status</Text>
            <Text
              style={{
                color:
                  ticketDetails.ticket_status === 'Closed'
                    ? '#6c757d'
                    : ticketDetails.ticket_status === 'Resolved'
                    ? '#198754'
                    : ticketDetails.ticket_status === 'Pending'
                    ? '#0d6efd'
                    : '#ffc107',
                fontSize: 13,
                fontFamily: 'Montserrat-SemiBold',
                flex: 0.6,
              }}
            >
              {ticketDetails.ticket_status}
            </Text>
          </View>
          <View style={styles.rowDef}>
            <Text style={styles.textBold}>Created By</Text>
            <Text style={styles.textMedium}>
              {ticketDetails?.ticket_created_date || 'N/A'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  rowDef: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 5,
    paddingHorizontal: 5,
    alignItems: 'center',
  },
  textBold: {
    fontSize: 14,
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
    flex: 0.6,
    // marginVertical: 5,
  },
  textMedium: {
    fontSize: 13,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
    flex: 0.6,
    // marginVertical: 5,
  },
  productImage: {
    width: '100%',
    height: 150,
    alignSelf: 'center',
    flex: 0.6,
  },
});

export default TicketDetails;
