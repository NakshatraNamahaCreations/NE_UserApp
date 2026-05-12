import {
  View,
  Text,
  Pressable,
  TextInput,
  StyleSheet,
  Image,
  Dimensions,
  ActivityIndicator,
  FlatList,
  StatusBar,
} from 'react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import StarRating from '../Ratings/StarRating';
import SortModal from './SortModal';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useProductContext } from '../../utilities/AvailableProduct';
import { formatAmount } from '../../utilities/formatAmount';

const calculateAverageRating = reviews => {
  if (!reviews || reviews.length === 0) return 0;
  const total = reviews.reduce((sum, review) => sum + review.ratings, 0);
  return (total / reviews.length).toFixed(1);
};

const ProductCard = React.memo(function ProductCard({
  item,
  itemWidth,
  averageRating,
  onPress,
}) {
  return (
    <Pressable style={[styles.card, { width: itemWidth }]} onPress={onPress}>
      <Image style={styles.cardImage} source={{ uri: item.product_image[0] }} />
      <View style={{ paddingHorizontal: 5 }}>
        <Text style={styles.cardName} numberOfLines={1} ellipsizeMode="tail">
          {item.product_name}
        </Text>
        <View style={styles.ratingContainer}>
          <StarRating rating={parseFloat(averageRating)} />
          <Text style={styles.productRating}>{averageRating}</Text>
        </View>
        <View style={{ flexDirection: 'row' }}>
          <Text style={styles.cardPrice}>
            ₹{formatAmount(item.product_price)}/day
          </Text>
        </View>
      </View>
    </Pressable>
  );
});

function ProductFiltered() {
  useBackHandler();
  const { availableProducts } = useProductContext(null);
  const route = useRoute();
  const navigation = useNavigation();
  const category = route.params.category;
  const [showSort, setShowSort] = useState(false);

  const [searchProduct, setSearchProduct] = useState('');
  const [loading] = useState(false);
  const [checked, setChecked] = useState('first');
  const [tempChecked, setTempChecked] = useState('default');
  const [windowWidth, setWindowWidth] = useState(
    () => Dimensions.get('window').width,
  );

  const numColumns = windowWidth > 600 ? 4 : 3;
  const itemWidth = windowWidth / numColumns - 5;

  useEffect(() => {
    const handleChange = ({ window }) => setWindowWidth(window.width);
    const subscription = Dimensions.addEventListener('change', handleChange);
    return () => subscription?.remove();
  }, []);

  const filteredProducts = useMemo(
    () =>
      (availableProducts || []).filter(
        item => item.product_category === category.categoryName,
      ),
    [availableProducts, category.categoryName],
  );

  const searchedProducts = useMemo(() => {
    const term = searchProduct.trim().toLowerCase();
    if (!term) return filteredProducts;
    return filteredProducts.filter(item =>
      item.product_name.toLowerCase().includes(term),
    );
  }, [searchProduct, filteredProducts]);

  const ratingsById = useMemo(() => {
    const map = new Map();
    for (const p of searchedProducts) {
      map.set(p._id, calculateAverageRating(p.Reviews));
    }
    return map;
  }, [searchedProducts]);

  const sortedAndFilteredProducts = useMemo(() => {
    if (checked === 'first' || checked === 'default') return searchedProducts;
    const arr = [...searchedProducts];
    arr.sort((a, b) => {
      switch (checked) {
        case 'new':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'low':
          return a.product_price - b.product_price;
        case 'high':
          return b.product_price - a.product_price;
        case 'ratingLow':
          return (
            parseFloat(ratingsById.get(a._id)) -
            parseFloat(ratingsById.get(b._id))
          );
        case 'ratingHigh':
          return (
            parseFloat(ratingsById.get(b._id)) -
            parseFloat(ratingsById.get(a._id))
          );
        default:
          return 0;
      }
    });
    return arr;
  }, [checked, searchedProducts, ratingsById]);

  const toggleSortModal = useCallback(() => setShowSort(true), []);
  const closeSortModal = useCallback(() => setShowSort(false), []);
  const handleSortOptionSelect = useCallback(
    sortOption => setTempChecked(sortOption),
    [],
  );
  const handleApplySort = useCallback(() => {
    setChecked(tempChecked);
    setShowSort(false);
  }, [tempChecked]);

  const handleGoBack = useCallback(() => navigation.goBack(), [navigation]);
  const handleNavigateToProduct = useCallback(
    item => navigation.navigate('ProductDetails', { item }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }) => (
      <ProductCard
        item={item}
        itemWidth={itemWidth}
        averageRating={ratingsById.get(item._id) ?? 0}
        onPress={() => handleNavigateToProduct(item)}
      />
    ),
    [itemWidth, ratingsById, handleNavigateToProduct],
  );

  const keyExtractor = useCallback(item => item._id, []);

  const ListFooter = useMemo(() => <View style={{ height: 80 }} />, []);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          position: 'relative',
        }}
      >
        <ActivityIndicator size="large" color="#0a6fe8" />
      </View>
    );
  }

  return (
    <SafeAreaView>
      <StatusBar translucent barStyle="dark-content" />
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: 'white',
          elevation: 1,
          alignItems: 'center',
          paddingVertical: 14,
          paddingHorizontal: 10,
        }}
      >
        <Pressable style={{ marginLeft: 10 }} onPress={handleGoBack}>
          <Ionicons name="arrow-back" size={25} color="black" />
        </Pressable>
        <Text
          style={{
            color: 'black',
            fontSize: 17,
            marginBottom: 3,
            marginLeft: 30,
            fontFamily: 'Montserrat-SemiBold',
            width: '100%',
          }}
        >
          {category.categoryName}
        </Text>
      </View>

      {filteredProducts?.length === 0 ? null : (
        <>
          <View
            style={{
              flexDirection: 'row',
              marginTop: 10,
              alignItems: 'center',
              marginHorizontal: 5,
              marginBottom: 5,
            }}
          >
            <View style={{ flex: 0.3 }}>
              <Pressable
                onPress={toggleSortModal}
                style={{
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: '#efefef',
                  paddingVertical: 15,
                  backgroundColor: 'white',
                  paddingHorizontal: 10,
                }}
              >
                <Text
                  style={{
                    color: '#2f2f2f',
                    fontSize: 13,
                    fontFamily: 'Montserrat-SemiBold',
                    textAlign: 'center',
                  }}
                >
                  Sort{' '}
                  <MaterialCommunityIcons
                    name="sort"
                    size={20}
                    color="#575656"
                  />
                </Text>
              </Pressable>
            </View>
            <View style={{ flex: 0.7 }}>
              <TextInput
                style={{
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: '#efefef',
                  paddingVertical: 15,
                  marginLeft: 5,
                  paddingHorizontal: 10,
                  color: 'black',
                  fontFamily: 'Montserrat-Medium',
                  backgroundColor: 'white',
                }}
                placeholderTextColor="#737373"
                placeholder={`Search for ${category.categoryName}`}
                value={searchProduct}
                onChangeText={item => setSearchProduct(item)}
              />
            </View>
          </View>
        </>
      )}
      <FlatList
        key={`flatlist-${numColumns}`}
        data={sortedAndFilteredProducts}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        numColumns={numColumns}
        onEndReachedThreshold={0.5}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        removeClippedSubviews={true}
        windowSize={5}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListFooterComponent={ListFooter}
        ListEmptyComponent={
          searchProduct.trim() !== '' ? (
            <Text style={styles.emptyText}>No products found</Text>
          ) : null
        }
      />
      <SortModal
        visible={showSort}
        onClose={closeSortModal}
        onSortOptionSelect={handleSortOptionSelect}
        tempChecked={tempChecked}
        onApplySort={handleApplySort}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productRating: {
    fontSize: 13,
    fontFamily: 'Montserrat-SemiBold',
    marginLeft: 5,
  },
  card: {
    margin: 2,
    borderRadius: 5,
    backgroundColor: 'white',
    padding: 5,
  },
  cardImage: {
    width: '100%',
    height: 100,
    borderRadius: 10,
    alignSelf: 'center',
  },
  cardName: {
    color: 'black',
    fontSize: 14,
    marginBottom: 3,
    fontFamily: 'Montserrat-SemiBold',
    width: '100%',
  },
  cardPrice: {
    fontSize: 12,
    color: 'black',
    marginVertical: 5,
    fontFamily: 'Montserrat-SemiBold',
  },
  emptyText: {
    textAlign: 'center',
    fontFamily: 'Montserrat-Medium',
    marginTop: 20,
    color: '#777',
  },
});

export default ProductFiltered;
