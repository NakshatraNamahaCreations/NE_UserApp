import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';

const HelpCenter = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const profileData = route.params.profileData;
  useBackHandler();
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
            HELP CENTRE
          </Text>
        </View>
      </View>

      <ScrollView style={{ padding: 15 }}>
        <Text style={styles.listItem}>
          We’re here to assist you every step of the way, ensuring a seamless
          experience for your event planning and rentals.
        </Text>
        <Text style={styles.subHeader}>Contact Us</Text>
        <Text style={styles.listItem}>
          <Text style={{ fontFamily: 'Montserrat-SemiBold' }}>
            {profileData.contact_email}
          </Text>
        </Text>
        <Text style={styles.listItem}>
          <Text style={{ fontFamily: 'Montserrat-SemiBold' }}>
            Phone: {profileData.contact_phone}
          </Text>{' '}
        </Text>
        <Text style={styles.subHeader}>Address</Text>
        <Text style={[styles.listItem]}>{profileData.corporate_address}</Text>
        {/* <Text style={[styles.listItem, {marginTop: 10}]}>
        FAQs : Visit our FAQ section for quick answers to common questions.
      </Text> */}
        <Text style={[styles.listItem, { marginTop: 20 }]}>
          At Nithyaevent, we value your satisfaction and are committed to
          ensuring your event is a success. If you need further assistance,
          don’t hesitate to reach out. We’re always happy to help!
        </Text>
        <Text style={[styles.listItem, { marginTop: 20 }]}>
          <Text style={styles.bold}>
            Nithyaevent – Making your celebrations hassle-free.
          </Text>
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HelpCenter;

const styles = StyleSheet.create({
  subHeader: {
    fontSize: 15,
    marginVertical: 8,
    color: '#4f4f4f',
    fontFamily: 'Montserrat-SemiBold',
  },
  listItem: {
    fontSize: 13,
    lineHeight: 24,
    marginBottom: 4,
    color: '#555',
    textAlign: 'justify',
    fontFamily: 'Montserrat-Medium',
  },
  bold: {
    fontFamily: 'Montserrat-Bold',
  },
});
