import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Dimensions,
  StatusBar,
  FlatList,
} from 'react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { apiUrl } from '../../api-services/api-constants';
import debounce from 'lodash.debounce';
import { categories } from '../../data/global-data';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const matchText = (value, q) =>
  typeof value === 'string' && value.toLowerCase().includes(q);

const vendorDirectMatch = (vendor, q) => {
  if (!vendor) return false;
  if (matchText(vendor.vendor_name, q)) return true;
  if (matchText(vendor.shop_name, q)) return true;
  if (matchText(vendor.profession, q)) return true;
  if (matchText(vendor.email, q)) return true;
  if (Array.isArray(vendor.address)) {
    for (const addr of vendor.address) {
      if (
        matchText(addr?.cityDownVillage, q) ||
        matchText(addr?.distric, q) ||
        matchText(addr?.state, q) ||
        matchText(addr?.pincode, q)
      ) {
        return true;
      }
    }
  }
  return false;
};

const productMatch = (product, q) => {
  if (!product) return false;
  return (
    matchText(product.product_name, q) ||
    matchText(product.product_description, q) ||
    matchText(product.product_category, q) ||
    matchText(product.brand, q) ||
    matchText(product.model_name, q) ||
    matchText(product.material_type, q) ||
    matchText(product.product_type, q) ||
    matchText(product.shop_name, q) ||
    matchText(product.vendor_name, q)
  );
};

export default function Search() {
  useBackHandler();
  const navigation = useNavigation();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [allVendors, setAllVendors] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [vendorsRes, productsRes] = await Promise.all([
          axios.get(`${apiUrl.BASEURL}${apiUrl.GET_ALL_VENDORS}`),
          axios.get(`${apiUrl.BASEURL}${apiUrl.GET_RENTAL_PRODUCTS}`),
        ]);
        if (cancelled) return;
        setAllVendors(Array.isArray(vendorsRes?.data) ? vendorsRes.data : []);
        setAllProducts(productsRes?.data?.data || []);
      } catch (error) {
        console.log('Search bootstrap error =>', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const runDebouncedSearch = useMemo(
    () =>
      debounce(val => {
        setDebouncedKeyword(val.trim().toLowerCase());
        setSearching(false);
      }, 350),
    [],
  );

  useEffect(() => () => runDebouncedSearch.cancel(), [runDebouncedSearch]);

  const onChangeSearch = useCallback(
    val => {
      setSearchKeyword(val);
      setSearching(true);
      runDebouncedSearch(val);
    },
    [runDebouncedSearch],
  );

  const matchedVendors = useMemo(() => {
    const q = debouncedKeyword;
    if (!q) return [];

    const matchedVendorIds = new Set();
    for (const product of allProducts) {
      if (productMatch(product, q) && product?.vendor_id) {
        matchedVendorIds.add(product.vendor_id);
      }
    }

    const seen = new Set();
    const results = [];
    for (const vendor of allVendors) {
      const id = vendor?._id;
      if (!id || seen.has(id)) continue;
      if (vendorDirectMatch(vendor, q) || matchedVendorIds.has(id)) {
        seen.add(id);
        results.push(vendor);
      }
    }
    return results;
  }, [debouncedKeyword, allVendors, allProducts]);

  const openVendor = useCallback(
    vendor => {
      if (vendor?.profession !== 'Vendor & Seller') {
        navigation.navigate('ServiceDetails', { serviceDetails: vendor });
      } else {
        navigation.navigate('VendorProfile', { vendorProfile: vendor });
      }
    },
    [navigation],
  );

  const renderVendorCard = useCallback(
    ({ item }) => {
      const addr = item?.address?.[0];
      return (
        <TouchableOpacity
          style={styles.vendorCard}
          onPress={() => openVendor(item)}
        >
          {item?.shop_image_or_logo ? (
            <Image
              source={{ uri: item.shop_image_or_logo }}
              style={styles.vendorImage}
            />
          ) : (
            <View style={[styles.vendorImage, styles.placeholderImage]}>
              <Text style={styles.placeholderText}>No Image</Text>
            </View>
          )}
          <View style={styles.vendorInfo}>
            <Text style={styles.vendorTitle} numberOfLines={1}>
              {item?.shop_name || item?.vendor_name}
            </Text>
            {item?.profession ? (
              <Text style={styles.vendorProfession} numberOfLines={1}>
                {item.profession}
              </Text>
            ) : null}
            {addr ? (
              <Text style={styles.vendorAddress} numberOfLines={2}>
                {[addr?.cityDownVillage, addr?.distric, addr?.state]
                  .filter(Boolean)
                  .join(', ')}
              </Text>
            ) : null}
          </View>
        </TouchableOpacity>
      );
    },
    [openVendor],
  );

  const showCategoryGrid =
    !searching && debouncedKeyword === '' && searchKeyword === '';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent barStyle="dark-content" />
      <View style={styles.searchBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backIcon}
        >
          <Feather name="chevron-left" size={25} color="black" />
        </TouchableOpacity>
        <TextInput
          placeholderTextColor="#757575"
          placeholder="Search vendors, services, products..."
          value={searchKeyword}
          onChangeText={onChangeSearch}
          style={styles.searchInput}
        />
        {searchKeyword.length > 0 ? (
          <TouchableOpacity
            onPress={() => {
              setSearchKeyword('');
              setDebouncedKeyword('');
              setSearching(false);
            }}
            style={styles.clearIcon}
          >
            <Feather name="x" size={20} color="#555" />
          </TouchableOpacity>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator
          size="small"
          color="#156651"
          style={{ marginTop: 20 }}
        />
      ) : showCategoryGrid ? (
        <ScrollView
          contentContainerStyle={styles.categoriesWrap}
          keyboardShouldPersistTaps="handled"
        >
          {categories.map((category, index) => (
            <Pressable
              key={index}
              style={styles.categoryItem}
              onPress={() => {
                navigation.navigate('ProductFiltered', { category });
              }}
            >
              <Image
                source={category.categoryImage}
                style={styles.categoryImage}
              />
              <Text style={styles.categoryText}>{category.categoryName}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : searching ? (
        <ActivityIndicator
          size="small"
          color="#156651"
          style={{ marginTop: 20 }}
        />
      ) : matchedVendors.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>
            No vendors found for "{searchKeyword.trim()}".
          </Text>
        </View>
      ) : (
        <FlatList
          data={matchedVendors}
          keyExtractor={(item, index) => `${item?._id || index}`}
          renderItem={renderVendorCard}
          contentContainerStyle={{ paddingBottom: 20 }}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </SafeAreaView>
  );
}

const styles = {
  container: { padding: 5, flex: 1, backgroundColor: 'white' },
  searchBar: {
    borderWidth: 1,
    borderColor: '#d5d5d5',
    backgroundColor: 'white',
    marginVertical: 20,
    marginHorizontal: 5,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backIcon: { paddingHorizontal: 10 },
  searchInput: {
    flex: 1,
    color: 'black',
    fontSize: 14,
    height: 50,
    paddingRight: 10,
    fontFamily: 'Montserrat-Medium',
  },
  clearIcon: { paddingHorizontal: 12 },
  categoriesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingBottom: 30,
  },
  categoryItem: {
    width: '33.33%',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    resizeMode: 'cover',
  },
  categoryText: {
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
    fontSize: 12,
    marginTop: 5,
    textAlign: 'center',
  },
  vendorCard: {
    margin: 5,
    borderWidth: 1,
    borderColor: '#d5d5d5',
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  vendorImage: {
    width: 90,
    height: 90,
    resizeMode: 'cover',
    borderRadius: 10,
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f3f3',
  },
  placeholderText: {
    color: '#ccc',
    fontFamily: 'Montserrat-SemiBold',
    fontSize: 11,
  },
  vendorInfo: { flex: 1, paddingLeft: 12 },
  vendorTitle: {
    fontSize: 14,
    fontFamily: 'Montserrat-SemiBold',
    color: 'black',
  },
  vendorProfession: {
    fontSize: 12,
    color: '#156651',
    fontFamily: 'Montserrat-SemiBold',
    marginTop: 4,
  },
  vendorAddress: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Montserrat-Medium',
    marginTop: 4,
  },
};
