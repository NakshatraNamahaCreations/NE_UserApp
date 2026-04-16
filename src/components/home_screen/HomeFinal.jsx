import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
  Pressable,
  RefreshControl,
  Alert,
  BackHandler,
  StatusBar,
} from 'react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import HeaderFinal from './HeaderFinal';
import axios from 'axios';
import { apiUrl } from '../../api-services/api-constants';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import THEMECOLOR from '../../utilities/color';
import { categories } from '../../data/global-data';
import Featured from './Featured';
import VendorDisplay from '../vendor/VendorDisplay';
import Service from './Service';
import { useDateContext } from '../../utilities/DateSelection';
import DisplayAllProduct from './DisplayAllProduct';
import AutoScrollingBanner from './AutoScrollingBanner';
import { useLocationContext } from '../../utilities/UserLocation';
import { useProductContext } from '../../utilities/AvailableProduct';
import { HomeSkeleton } from '../Loaders/ContentLoader';

const { width } = Dimensions.get('window');

const NEARBY_RADIUS_KM = 5;

const toRad = deg => deg * (Math.PI / 180);

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const isValidCoord = (lat, lng) =>
  typeof lat === 'number' &&
  typeof lng === 'number' &&
  !Number.isNaN(lat) &&
  !Number.isNaN(lng) &&
  lat !== 0 &&
  lng !== 0;

const extractUserCoords = locationData => {
  const lat =
    locationData?.markerCoordinate?.latitude ?? locationData?.latitude;
  const lng =
    locationData?.markerCoordinate?.longitude ?? locationData?.longitude;
  if (isValidCoord(lat, lng)) return { latitude: lat, longitude: lng };
  return null;
};

const parseDMY = dateStr => {
  if (!dateStr) return null;
  const [d, m, y] = dateStr.split('-').map(Number);
  if (!d || !m || !y) return null;
  return new Date(y, m - 1, d, 0, 0, 0, 0);
};

const parseISOToLocal = isoStr => {
  if (!isoStr) return null;
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
};

const isOverlap = (startA, endA, startB, endB) =>
  startA <= endB && endA >= startB;

const filterAvailableProducts = (products, orders, selStart, selEnd) => {
  const hasDateRange = !!(selStart && selEnd);

  return products.filter(product => {
    const stock = Number(product?.stock_in_hand || 0);
    if (stock === 0) return false;

    if (hasDateRange) {
      const blockStart = parseDMY(product?.block_start_date);
      const blockEnd = parseDMY(product?.block_end_date);
      if (
        blockStart &&
        blockEnd &&
        isOverlap(selStart, selEnd, blockStart, blockEnd)
      ) {
        return false;
      }

      let totalBooked = 0;
      for (const order of orders) {
        if (!order?.product_data) continue;
        for (const p of order.product_data) {
          if (p?.id !== product?._id) continue;
          const orderStart = parseISOToLocal(p?.eventStartDate);
          const orderEnd = parseISOToLocal(p?.eventEndDate);
          if (!orderStart || !orderEnd) continue;
          if (isOverlap(selStart, selEnd, orderStart, orderEnd)) {
            totalBooked += Number(p?.quantity || 0);
          }
        }
      }
      return stock > totalBooked;
    }

    return true;
  });
};

const CategoryItem = React.memo(function CategoryItem({ category, onPress }) {
  return (
    <Pressable onPress={onPress}>
      <View style={styles.categories}>
        <View style={styles.categoryImageWrap}>
          <Image source={category.categoryImage} style={styles.logo} />
        </View>
        <Text style={styles.categoryText}>{category.categoryName}</Text>
      </View>
    </Pressable>
  );
});


export default function HomeFinal() {
  const navigation = useNavigation();
  const { locationData } = useLocationContext(null);
  const { dateSelection } = useDateContext();
  const { setAvailableProducts } = useProductContext();

  const [allVendorsRaw, setAllVendorsRaw] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [allRentalProducts, setAllRentalProducts] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const userLocation = useMemo(
    () => extractUserCoords(locationData),
    [
      locationData?.markerCoordinate?.latitude,
      locationData?.markerCoordinate?.longitude,
      locationData?.latitude,
      locationData?.longitude,
    ],
  );

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        Alert.alert(
          'Exit App',
          'Do you want to exit the app?',
          [
            { text: 'Cancel', onPress: () => null, style: 'cancel' },
            { text: 'Yes', onPress: () => BackHandler.exitApp() },
          ],
          { cancelable: false },
        );
        return true;
      };
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );
      return () => backHandler.remove();
    }, []),
  );

  const fetchAllVendor = useCallback(async () => {
    try {
      const res = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_ALL_VENDORS}`,
      );
      if (res.status === 200) {
        setAllVendorsRaw(res?.data || []);
      }
    } catch (error) {
      console.log('fetchAllVendor error =>', error);
    }
  }, []);

  const getAllRentalProducts = useCallback(async () => {
    try {
      const res = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_RENTAL_PRODUCTS}?limit=10`,
      );
      if (res.status === 200) {
        setAllRentalProducts(res?.data?.data || []);
      }
    } catch (error) {
      console.log('getAllRentalProducts error =>', error);
    }
  }, []);

  const fetchAllOrders = useCallback(async () => {
    try {
      const res = await axios.get(`${apiUrl.BASEURL}${apiUrl.GET_ORDER}`);
      if (res.status === 200) {
        setAllOrders(res?.data || []);
      }
    } catch (error) {
      console.log('fetchAllOrders error =>', error);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsInitialLoading(true);
      await Promise.all([
        fetchAllVendor(),
        getAllRentalProducts(),
        fetchAllOrders(),
      ]);
      if (!cancelled) setIsInitialLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchAllVendor, getAllRentalProducts, fetchAllOrders]);

  const nearbyVendors = useMemo(() => {
    if (!userLocation || !allVendorsRaw.length) return [];
    return allVendorsRaw.filter(vendor => {
      const vendorLocation = vendor?.address?.[0];
      if (!vendorLocation) return false;
      const vLat = Number(vendorLocation.latitude);
      const vLng = Number(vendorLocation.longitude);
      if (!isValidCoord(vLat, vLng)) return false;
      const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        vLat,
        vLng,
      );
      return distance <= NEARBY_RADIUS_KM;
    });
  }, [allVendorsRaw, userLocation]);

  const show5Vendors = useMemo(
    () => nearbyVendors.slice(0, 5),
    [nearbyVendors],
  );

  const availableItems = useMemo(() => {
    if (!allRentalProducts.length) return [];
    const selStart = parseDMY(dateSelection?.startDate);
    const selEnd = parseDMY(dateSelection?.endDate);
    return filterAvailableProducts(
      allRentalProducts,
      allOrders || [],
      selStart,
      selEnd,
    );
  }, [allRentalProducts, allOrders, dateSelection?.startDate, dateSelection?.endDate]);

  useEffect(() => {
    setAvailableProducts(availableItems);
  }, [availableItems, setAvailableProducts]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchAllVendor(),
        getAllRentalProducts(),
        fetchAllOrders(),
      ]);
    } finally {
      setRefreshing(false);
      setRefreshKey(prev => prev + 1);
    }
  }, [fetchAllVendor, getAllRentalProducts, fetchAllOrders]);

  const goToAllProducts = useCallback(
    () => navigation.navigate('AllProducts'),
    [navigation],
  );

  const goToAllVendors = useCallback(
    () => navigation.navigate('AllVendors', { nearByVendors: nearbyVendors }),
    [navigation, nearbyVendors],
  );

  const handleCategoryPress = useCallback(
    category => navigation.navigate('ProductFiltered', { category }),
    [navigation],
  );

  if (isInitialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar translucent backgroundColor="white" barStyle="dark-content" />
        <HeaderFinal locationData={locationData?.address || ''} />
        <HomeSkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent backgroundColor="white" barStyle="dark-content" />
      <HeaderFinal locationData={locationData?.address || ''} />

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        <View>
          <AutoScrollingBanner refreshKey={refreshKey} />

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { flex: 0.6 }]}>Categories</Text>
          </View>

          <View style={styles.categoryContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              removeClippedSubviews
            >
              {categories.map((category, index) => (
                <CategoryItem
                  key={category?.categoryName || index}
                  category={category}
                  onPress={() => handleCategoryPress(category)}
                />
              ))}
            </ScrollView>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { flex: 0.6 }]}>
              Featured Products
            </Text>
            <TouchableOpacity
              style={styles.seeMoreWrap}
              onPress={goToAllProducts}
            >
              <Text style={styles.seeMore}>See More</Text>
            </TouchableOpacity>
          </View>
          <Featured />

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { flex: 0.6 }]}>
              Near By Vendors
            </Text>
            {nearbyVendors.length > 5 && (
              <TouchableOpacity
                style={styles.seeMoreWrap}
                onPress={goToAllVendors}
              >
                <Text style={styles.seeMore}>See More</Text>
              </TouchableOpacity>
            )}
          </View>
          <View>
            <VendorDisplay nearByVendors={show5Vendors} />
          </View>

          <View>
            <Service refreshKey={refreshKey} />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { flex: 0.6 }]}>
              Shop By All Categories
            </Text>
          </View>

          <View style={styles.productContainer}>
            <DisplayAllProduct allRentalProducts={availableItems} />
            <TouchableOpacity
              style={styles.viewMoreWrap}
              onPress={goToAllProducts}
            >
              <Text style={styles.viewMoreButton}>View More</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 15,
    marginTop: 10,
  },
  categoryContainer: {
    marginTop: 10,
  },
  productContainer: {
    marginTop: 10,
    marginBottom: 20,
  },
  bannerImage: {
    width: width - 10,
    height: 200,
    borderRadius: 15,
    marginHorizontal: 5,
    resizeMode: 'stretch',
  },
  sectionTitle: {
    fontSize: 16,
    color: 'black',
    fontFamily: 'Montserrat-Bold',
  },
  seeMore: {
    color: '#156651',
    fontSize: 12,
    fontFamily: 'Montserrat-Bold',
    textDecorationColor: '#156651',
    textDecorationStyle: 'solid',
    textDecorationLine: 'underline',
  },
  seeMoreWrap: {
    flex: 0.6,
    alignItems: 'flex-end',
  },
  logo: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
    resizeMode: 'cover',
  },
  categories: { flex: 0.4, padding: 10, alignItems: 'center' },
  categoryImageWrap: { width: 60, height: 60 },
  categoryText: {
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
    fontSize: 12,
    marginTop: 10,
  },
  viewMoreWrap: {
    flex: 0.6,
    alignItems: 'center',
    marginTop: 15,
  },
  viewMoreButton: {
    color: 'white',
    backgroundColor: THEMECOLOR.mainColor,
    fontSize: 12,
    borderRadius: 5,
    fontFamily: 'Montserrat-SemiBold',
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
});
