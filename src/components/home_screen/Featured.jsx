import {useNavigation} from '@react-navigation/native';
import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import StarRating from '../Ratings/StarRating';
import {useProductContext} from '../../utilities/AvailableProduct';
import FastImage from 'react-native-fast-image';
import THEMECOLOR from '../../utilities/color';
import {formatAmount} from '../../utilities/formatAmount';
// import moment from 'moment';

function Featured() {
  const navigation = useNavigation();
  const {availableProducts} = useProductContext();
  const productsToDisplay = (availableProducts || [])?.slice(5, 10);
  console.log('availableProducts', availableProducts);
  const [loading, setLoading] = React.useState(true);

  const calculateAverageRating = reviews => {
    if (!reviews || reviews.length === 0) return 0;

    const totalRatings = reviews.reduce(
      (sum, review) => sum + review.ratings,
      0,
    );
    return (totalRatings / reviews.length).toFixed(1);
  };

  const renderItem = useCallback(({item}) => {
    const averageRating = calculateAverageRating(item.Reviews);
    return (
      <Pressable
        style={styles.featuredItem}
        onPress={() => navigation.navigate('ProductDetails', {item})}>
        {/* <Image
          style={styles.productImage}
          source={{ uri: item.product_image[0] }}
        /> */}
        {/* {loading && (
          <ActivityIndicator
            size="small"
            color={THEMECOLOR.mainColor}
            style={{
              position: 'absolute',
              top: '25%',
              right: '50%',
              zIndex: 2,
            }}
          />
        )} */}
        <FastImage
          style={styles.productImage}
          source={{
            uri: item.product_image[0],
            priority: FastImage.priority.high,
            cache: FastImage.cacheControl.immutable,
          }}
          resizeMode={FastImage.resizeMode.cover}
          onLoadEnd={() => setLoading(false)}
        />
        <View style={{paddingHorizontal: 10, paddingVertical: 10}}>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={styles.productName}>
            {item.product_name}
          </Text>
          <View style={styles.row}>
            <Text style={styles.productPrice}>
              ₹{formatAmount(item.product_price)}
              <Text
                style={{
                  fontSize: 9,
                  color: 'red',
                  marginVertical: 3,
                  fontFamily: 'Montserrat-Bold',
                }}>
                /day
              </Text>
            </Text>
            <Text style={styles.mrp_rate}>₹{formatAmount(item.mrp_rate)}</Text>

            <View style={styles.ratingContainer}>
              <StarRating rating={parseFloat(averageRating)} />
              <Text style={styles.productRating}>{averageRating}</Text>
            </View>
          </View>
        </View>
      </Pressable>
    );
  }, []);

  return (
    <View style={{marginVertical: 10}}>
      {/* {isLoading ? (
        <FlatList
          data={[1, 2, 3, 4, 5]}
          keyExtractor={item => item._id.toString()}
          renderItem={() => <ProductLoader />}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      ) : ( */}

      <View style={{paddingLeft: 10}}>
        <FlatList
          data={productsToDisplay}
          keyExtractor={(item, index) => `${item._id}-${index}`}
          renderItem={renderItem}
          horizontal
          showsHorizontalScrollIndicator={false}
          // onEndReached={loadMoreProducts}
          onEndReachedThreshold={0.5}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          removeClippedSubviews={true}
          windowSize={5}
        />
      </View>
      {/* )} */}
    </View>
  );
}

const styles = StyleSheet.create({
  featuredItem: {
    width: 150,
    margin: 2,
    borderRadius: 15,
    backgroundColor: 'white',
    padding: 5,
  },
  productName: {
    fontSize: 13,
    color: '#363636',
    marginBottom: 3,
    fontFamily: 'Montserrat-SemiBold',
  },
  productImage: {
    width: '70%',
    height: 100,
    alignSelf: 'center',
    borderRadius: 10,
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
});

export default React.memo(Featured);
