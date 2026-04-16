import { View, Text, TouchableOpacity, StatusBar } from 'react-native';
import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Badge } from 'react-native-paper';
import HeaderStatusBar from './HeaderStatusBar';

const DefaultHeader = () => {
  const navigation = useNavigation();
  const cart = useSelector(state => state.cart);
  const serviceCart = useSelector(state => state.serviceCart);
  const techCart = useSelector(state => state.technicianCart);
  const totalCart =
    (cart.length > 0 ? cart.length : 0) +
    (serviceCart.length > 0 ? serviceCart.length : 0) +
    (techCart.length > 0 ? techCart.length : 0);
  return (

    <View
      style={{
        backgroundColor: 'white',
        elevation: 2,
        shadowOpacity: 0,
        borderBottomWidth: 0,
        borderBottomColor: 'transparent',
        paddingVertical: 10,
        paddingHorizontal: 10,
      }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: 10,
          paddingVertical: 5,
        }}>
        <TouchableOpacity
          style={{ marginLeft: 5 }}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={23} color="black" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate('BottomTab', { screen: 'My Cart' })
          }>
          <AntDesign
            name="shoppingcart"
            size={23}
            color="black"
            style={{ marginHorizontal: 5 }}
          />
          <View
            style={{
              position: 'absolute',
              right: 0,
              top: -10,
            }}>
            {totalCart > 0 && (
              <Badge theme={{ colors: { primary: 'green' } }}>{totalCart}</Badge>
            )}
          </View>
        </TouchableOpacity>
      </View>
    </View>

  );
};

export default DefaultHeader;
