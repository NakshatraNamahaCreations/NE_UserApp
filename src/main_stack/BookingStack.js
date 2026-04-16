import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Booking from '../components/booking_screen/Booking';
const Stack = createNativeStackNavigator();

function BookingStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="My Bookings"
        component={Booking}
        options={{
          headerShown: false,
          headerStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
    </Stack.Navigator>
  );
}

export default BookingStack;
