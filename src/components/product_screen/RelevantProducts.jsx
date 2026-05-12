import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {useDispatch, useSelector} from 'react-redux';
import {incrementQuantity} from '../../state-management/cartSlice';
import THEMECOLOR from '../../utilities/color';
import {formatAmount} from '../../utilities/formatAmount';
import {useNavigation} from '@react-navigation/native';

const RelevantProducts = ({
  relevantProducts,
  handleDecrementQuantity,
  AddToCartForRelevantProduct,
  handleRemoveRelevantProduct,
}) => {
  const dispatch = useDispatch();
  const cart = useSelector(state => state.cart);
  const navigation = useNavigation();
  const handleProductClick = product => {
    navigation.navigate('ProductDetails', {item: product});
    handleRemoveRelevantProduct(product);
  };
  return (
    <View style={{flexDirection: 'row'}}>
      <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
        {relevantProducts.map((items, index) => {
          const productInCart = cart.find(item => item.id === items._id);
          return (
            <TouchableOpacity
              key={index}
              style={styles.addsOnView}
              onPress={() => handleProductClick(items)}>
              <View style={{padding: 3}}>
                {items.product_image && items.product_image.length > 0 ? (
                  <Image
                    style={styles.addsOnImage}
                    source={{
                      uri: items.product_image[0],
                    }}
                  />
                ) : (
                  <View
                    style={{
                      width: '100%',
                      height: 100,
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: '#f3f3f3',
                      borderRadius: 10,
                    }}>
                    <Text style={{color: '#ccc'}}>No Image</Text>
                  </View>
                )}
              </View>
              <View style={{backgroundColor: 'transparent', padding: 5}}>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={styles.addsOnText}>
                  {items.product_name}
                </Text>

                <Text
                  style={{
                    fontSize: 13,
                    color: '#363636',
                    marginVertical: 3,
                    fontFamily: 'Montserrat-Bold',
                  }}>
                  ₹{formatAmount(items.product_price)}/day
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    color: 'maroon',
                    fontFamily: 'Montserrat-Medium',
                    textDecorationLine: 'line-through',
                    marginBottom: 5,
                  }}>
                  ₹{formatAmount(items.mrp_rate)}
                </Text>
                {productInCart ? (
                  productInCart.quantity > 0 ? (
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        flex: 0.6,
                        marginTop: 2,
                      }}>
                      <TouchableOpacity
                        onPress={() => handleDecrementQuantity(items._id)}>
                        <AntDesign
                          name="minus"
                          size={13}
                          color="white"
                          style={{
                            backgroundColor: THEMECOLOR.mainColor,
                            padding: 5,
                            borderRadius: 50,
                          }}
                        />
                      </TouchableOpacity>
                      <Text
                        style={{
                          fontSize: 13,
                          color: 'black',
                          marginHorizontal: 10,
                          fontFamily: 'Montserrat-Medium',
                          textAlign: 'center',
                        }}>
                        {productInCart.quantity}
                      </Text>
                      <TouchableOpacity
                        onPress={() =>
                          dispatch(incrementQuantity({id: items._id}))
                        }>
                        <AntDesign
                          name="plus"
                          size={13}
                          color="white"
                          style={{
                            backgroundColor: THEMECOLOR.mainColor,
                            padding: 5,
                            borderRadius: 50,
                          }}
                        />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={() => AddToCartForRelevantProduct(items)}
                      style={{
                        flex: 0.6,
                        backgroundColor: THEMECOLOR.mainColor,
                        borderRadius: 5,
                        paddingTop: 5,
                      }}>
                      <Text
                        style={{
                          fontSize: 13,
                          color: 'white',
                          fontFamily: 'Montserrat-SemiBold',
                          textAlign: 'center',
                        }}>
                        + Add
                      </Text>
                    </TouchableOpacity>
                  )
                ) : (
                  <TouchableOpacity
                    onPress={() => AddToCartForRelevantProduct(items)}
                    style={{
                      flex: 0.6,
                      backgroundColor: THEMECOLOR.mainColor,
                      borderRadius: 5,
                      height: 30,
                      paddingTop: 5,
                    }}>
                    <Text
                      style={{
                        fontSize: 13,
                        color: 'white',
                        fontFamily: 'Montserrat-Medium',
                        textAlign: 'center',
                      }}>
                      + Add
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  addsOnView: {
    width: 150,
    // height: 200,
    margin: 2,
    backgroundColor: 'white',
    marginHorizontal: 5,
    borderRadius: 10,
    // borderColor: '#d7d7d7',
    // borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    // elevation: 2,
  },
  addsOnImage: {
    width: '70%',
    height: 100,
    borderRadius: 10,
    alignSelf: 'center',
  },
  addsOnText: {
    fontSize: 13,
    color: '#363636',
    marginBottom: 3,
    fontFamily: 'Montserrat-SemiBold',
  },
});

export default RelevantProducts;
