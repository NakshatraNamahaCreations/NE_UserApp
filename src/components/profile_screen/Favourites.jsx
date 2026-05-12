import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  FlatList,
  StatusBar,
} from 'react-native';
import Octicons from 'react-native-vector-icons/Octicons';
import axios from 'axios';
import { apiUrl } from '../../api-services/api-constants';
import { useUserContext } from '../../utilities/UserContext';
import THEMECOLOR from '../../utilities/color';
import useBackHandler from '../../utilities/useBackHandler';
import { formatAmount } from '../../utilities/formatAmount';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

function Favourites() {
  const navigation = useNavigation();
  const { userDataFromContext } = useUserContext();
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [companyProfile, setCompanyProfile] = useState({});
  useBackHandler();

  const userWishlist = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const res = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_WISHLIST_BY_USERID}${userDataFromContext?._id}`,
      );
      if (res.status === 200) {
        setWishlistItems(res.data.wishlist);
      }
    } catch (error) {
      console.log('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    userWishlist();
  }, []);

  const fetchData = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await axios.get(`${apiUrl.BASEURL}${apiUrl.GET_PROFILE}`);
      if (res.status === 200) {
        const profile = res.data.profile;
        setCompanyProfile(profile);
      }
    } catch (error) {
      console.error('Failed to fetch teams:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRemoveWishlist = async id => {
    setIsLoading(true);
    try {
      const res = await axios.delete(
        `${apiUrl.BASEURL}${apiUrl.REMOVE_FROM_WISHLIST}${id}`,
      );
      if (res.status === 200) {
        console.log('wishlist removed');
        setWishlistItems(prevItems =>
          prevItems.filter(item => item._id !== id),
        );
        // setWishlistItems(wishlistItems.filter(item => item._id !== id));
        userWishlist();
      }
    } catch (error) {
      console.log('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderItem = useCallback(({ item }) => {
    return (
      <Pressable style={styles.featuredItem}>
        <Image
          style={styles.productImage}
          source={{ uri: item.product_image[0] }}
        />
        <View style={{ paddingHorizontal: 10, paddingVertical: 10 }}>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={styles.productName}
          >
            {item.product_name}
          </Text>
          <View style={styles.flexing}>
            <Text style={styles.productPrice}>
              ₹{formatAmount(item.product_price)}
              <Text
                style={{
                  fontSize: 9,
                  color: 'red',
                  marginVertical: 3,
                  fontFamily: 'Montserrat-Bold',
                }}
              >
                /day
              </Text>
            </Text>
            <TouchableOpacity onPress={() => handleRemoveWishlist(item._id)}>
              <Octicons
                name="heart-fill"
                size={20}
                color={THEMECOLOR.mainColor}
              />
            </TouchableOpacity>
          </View>
        </View>
      </Pressable>
    );
  }, []);

  console.log('wishlistItems', wishlistItems);

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color="#0a6fe8" style={styles.loader} />
      </View>
    );
  }
  return (
    <SafeAreaView style={{ height: '100%', backgroundColor: 'white' }}>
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
          // marginTop: 25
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
            Wishlist
          </Text>
        </View>
      </View>

      {wishlistItems.length > 0 ? (
        <FlatList
          key={'_'}
          data={wishlistItems}
          keyExtractor={(item, index) => `${item._id}-${index}`}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
        />
      ) : (
        <View
          style={{
            padding: 10,
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontSize: 15,
              color: '#adadad',
              fontFamily: 'Montserrat-Medium',
              marginTop: 10,
              textAlign: 'center',
            }}
          >
            No items in wishlist
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: '#adadad',
              fontFamily: 'Montserrat-Medium',
              marginTop: 10,
              textAlign: 'center',
            }}
          >
            Save your Favorite products here
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  row: {
    justifyContent: 'space-between',
    // marginBottom: 20,
  },
  flexing: {
    flex: 1,
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  featuredItem: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#c1c1c159',
    // aspectRatio: 1,
    marginBottom: 15,
    borderRadius: 5,
    backgroundColor: 'white',
    // elevation: 1,
    margin: 5,
  },
  productName: {
    fontSize: 12,
    color: '#363636',
    marginBottom: 3,
    fontFamily: 'Montserrat-SemiBold',
  },
  productImage: {
    width: 150,
    height: 150,
    alignSelf: 'center',
    // borderRadius: 10,
    resizeMode: 'stretch',
  },
  productPrice: {
    fontSize: 11,
    color: '#363636',
    marginVertical: 3,
    fontFamily: 'Montserrat-Bold',
  },
  mrp_rate: {
    fontSize: 12,
    color: 'red',
    marginVertical: 3,
    fontFamily: 'Montserrat-Medium',
    textDecorationLine: 'line-through',
  },
  productRating: {
    fontSize: 12,
    color: '#363636',
    marginLeft: 2,
    marginVertical: 5,
    fontFamily: 'Montserrat-SemiBold',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
});

export default Favourites;
