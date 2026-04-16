import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import MyProfile from '../components/profile_screen/MyProfile';
import BookingStack from '../main_stack/BookingStack';
import HomeFinal from '../components/home_screen/HomeFinal';
import Project from '../mood board/Project';
import Cart from '../components/cart_screen/Cart';
import THEMECOLOR from '../utilities/color';
import { useSelector } from 'react-redux';
import { useDateContext } from '../utilities/DateSelection';

const Tab = createBottomTabNavigator();

export default function BottomTab() {
  const { dateSelection } = useDateContext();
  const cart = useSelector(state => state.cart);
  const serviceCart = useSelector(state => state.serviceCart);
  const techCart = useSelector(state => state.technicianCart);
  const totalCart =
    (cart.length > 0 ? cart.length : 0) +
    (serviceCart.length > 0 ? serviceCart.length : 0) +
    (techCart.length > 0 ? techCart.length : 0);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        tabBarActiveTintColor: 'white', // Active icon and label color
        tabBarInactiveTintColor: '#666', // Inactive icon and label color
        tabBarActiveBackgroundColor: THEMECOLOR.mainColor, // Active tab background
        // tabBarStyle: { height: 55 },
        headerShown: false,
      }}>
      <Tab.Screen
        name="Home"
        component={HomeFinal}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <AntDesign name="home" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="BookingStack"
        component={BookingStack}
        options={{
          tabBarLabel: 'My Bookings',
          headerTitle: 'My Bookings',
          headerShown: true,
          headerStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
          tabBarIcon: ({ color, size }) => (
            <AntDesign name="calendar" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="project"
        component={Project}
        options={{
          tabBarLabel: 'Mood Board',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="pencil-ruler" color={color} size={size} />
          ),
        }}
      />
      {dateSelection !== null && (
        <Tab.Screen
          name="My Cart"
          component={Cart}
          options={{
            tabBarBadge: totalCart > 0 ? totalCart : null,
            tabBarLabel: 'Cart',
            tabBarIcon: ({ color, size }) => (
              <AntDesign name="shoppingcart" color={color} size={size} />
            ),
          }}
        />
      )}
      <Tab.Screen
        name="You"
        component={MyProfile}
        options={{
          tabBarLabel: 'You',
          tabBarIcon: ({ color, size }) => (
            <AntDesign name="user" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}