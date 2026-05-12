import { useNavigation } from '@react-navigation/native';
import React, { useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  FlatList,
  Pressable,
} from 'react-native';
import StarRating from '../Ratings/StarRating';
import { formatAmount } from '../../utilities/formatAmount';

const { width } = Dimensions.get('window');
const itemWidth = width / 3 - 10;

function DisplayAllProduct({ allRentalProducts }) {
  const navigation = useNavigation();

  const calculateAverageRating = useCallback(reviews => {
    if (!reviews || reviews.length === 0) return 0;
    const totalRatings = reviews.reduce(
      (sum, review) => sum + review.ratings,
      0,
    );
    return (totalRatings / reviews.length).toFixed(1);
  }, []);

  const renderItem = useCallback(
    ({ item }) => {
      const averageRating = calculateAverageRating(item.Reviews);

      return (
        <Pressable
          style={styles.featuredItem}
          onPress={() => navigation.navigate('ProductDetails', { item })}>
          <Image
            style={styles.productImage}
            source={{ uri: item.product_image[0] }}
            resizeMode="cover"
          />
          <View style={styles.productDetails}>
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
              <Text
                style={{
                  fontSize: 12,
                  color: 'red',
                  marginVertical: 3,
                  fontFamily: 'Montserrat-Medium',
                  textDecorationLine: 'line-through',
                }}>
                ₹{formatAmount(item.mrp_rate)}
              </Text>
              <View style={styles.ratingContainer}>
                <StarRating rating={parseFloat(averageRating)} />
                <Text style={styles.productRating}>{averageRating}</Text>
              </View>
            </View>
          </View>
        </Pressable>
      );
    },
    [calculateAverageRating, navigation],
  );

  return (
    <View style={{ marginLeft: 10 }}>
      <FlatList
        data={(allRentalProducts || [])?.slice(0, 6)}
        // data={allRentalProducts.slice(0, 6)}
        keyExtractor={(item, index) => `${item._id}-${index}`}
        renderItem={renderItem}
        onEndReachedThreshold={0.5}
        initialNumToRender={6}
        maxToRenderPerBatch={10}
        removeClippedSubviews
        windowSize={5}
        numColumns={3}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  featuredItem: {
    width: itemWidth,
    margin: 2,
    borderRadius: 15,
    backgroundColor: 'white',
    padding: 5,
  },
  productImage: {
    width: '100%',
    height: 100,
    borderRadius: 10,
    alignSelf: 'center',
  },
  productInfo: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  productName: {
    fontSize: 13,
    color: '#363636',
    marginBottom: 3,
    fontFamily: 'Montserrat-SemiBold',
  },
  productPrice: {
    fontSize: 11,
    color: '#363636',
    marginVertical: 3,
    fontFamily: 'Montserrat-Bold',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productRating: {
    fontSize: 12,
    color: '#363636',
    marginLeft: 2,
    marginVertical: 5,
    fontFamily: 'Montserrat-SemiBold',
  },
});

export default memo(DisplayAllProduct);
