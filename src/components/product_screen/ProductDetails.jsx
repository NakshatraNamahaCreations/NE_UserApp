import React, {
  useState,
  useEffect,
  useRef,
  memo,
  useMemo,
  useCallback,
} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  Alert,
  StatusBar,
  FlatList,
  ToastAndroid,
} from 'react-native';
import EvilIcons from 'react-native-vector-icons/EvilIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Octicons from 'react-native-vector-icons/Octicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import Video from 'react-native-video';
import axios from 'axios';
import moment from 'moment';
import { useDispatch, useSelector } from 'react-redux';
import {
  addToCart,
  decrementQuantity,
  removeFromCart,
} from '../../state-management/cartSlice';
import THEMECOLOR from '../../utilities/color';
import { formatAmount } from '../../utilities/formatAmount';
import {
  addTechToCart,
  removeTechFromCart,
} from '../../state-management/technicianSlice';
import { useDateContext } from '../../utilities/DateSelection';
import AddTechniciansModal from './AddTechniciansModal';
import RelevantProducts from './RelevantProducts';
import { useUserContext } from '../../utilities/UserContext';
import DefaultHeader from '../../utilities/DefaultHeader';
import ConfettiCannon from 'react-native-confetti-cannon';
import useBackHandler from '../../utilities/useBackHandler';
import { SafeAreaView } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { apiUrl } from '../../api-services/api-constants';
import ProductTab from './ProductTab';

const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');
const MEDIA_HEIGHT = 300;
const FALLBACK_IMAGE = require('../../../assets/default-fallback-image.png');

const buildCartItem = (src, dateSelection, extras = {}) => ({
  id: src?._id,
  productName: src?.product_name,
  productPrice: src?.product_price,
  mrpPrice: src?.mrp_rate,
  productDimension: src?.product_dimension,
  store: src?.shop_name,
  imageUrl: src?.product_image?.[0] || '',
  sellerName: src?.vendor_name,
  sellerId: src?.vendor_id,
  eventStartDate: dateSelection?.startDate,
  eventEndDate: dateSelection?.endDate,
  commissionTax: src?.commission_tax,
  commissionPercentage: src?.commission_percentage,
  ...extras,
});

const MediaItem = memo(function MediaItem({ item, index, activeIndex, width }) {
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const uri = typeof item === 'string' ? item : item?.uri || '';
  const cleanUri = uri?.trim?.() || '';
  const isVideo = /\.mp4($|\?)/i.test(cleanUri);
  const isActive = activeIndex === index;

  useEffect(() => {
    setLoading(true);
    setHasError(false);
  }, [cleanUri]);

  const onLoadEnd = useCallback(() => setLoading(false), []);
  const onError = useCallback(() => {
    setLoading(false);
    setHasError(true);
  }, []);

  return (
    <View style={[styles.mediaWrapper, { width }]}>
      {loading && !hasError && (
        <ActivityIndicator
          size="small"
          color={THEMECOLOR.mainColor}
          style={styles.mediaLoader}
        />
      )}

      {isVideo ? (
        isActive ? (
          <Video
            source={{ uri: cleanUri }}
            style={styles.mainMedia}
            resizeMode="contain"
            repeat
            muted
            paused={!isActive}
            playInBackground={false}
            playWhenInactive={false}
            ignoreSilentSwitch="ignore"
            controls={false}
            onLoadStart={() => setLoading(true)}
            onLoad={onLoadEnd}
            onError={onError}
          />
        ) : (
          <FastImage
            source={FALLBACK_IMAGE}
            style={styles.mainMedia}
            resizeMode={FastImage.resizeMode.contain}
            onLoadEnd={onLoadEnd}
          />
        )
      ) : (
        <FastImage
          style={styles.mainMedia}
          source={{
            uri: cleanUri,
            priority: FastImage.priority.high,
            cache: FastImage.cacheControl.immutable,
          }}
          resizeMode={FastImage.resizeMode.contain}
          onLoadEnd={onLoadEnd}
          onError={onError}
        />
      )}

      {hasError && (
        <FastImage
          source={FALLBACK_IMAGE}
          style={[styles.mainMedia, styles.errorFallback]}
          resizeMode={FastImage.resizeMode.contain}
        />
      )}
    </View>
  );
});

const ReviewItem = memo(function ReviewItem({ item }) {
  const ratings = item?.ratings || 0;
  const dateText = item?.review_on
    ? moment(item.review_on).format('ll')
    : 'No date provided';
  return (
    <View>
      <View style={styles.reviewHeader}>
        <AntDesign name="user" color="black" size={15} />
        <Text style={styles.reviewUser}>{item?.user_name || 'User'}</Text>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {[0, 1, 2, 3, 4].map(star => (
          <AntDesign
            key={star}
            name="star"
            size={13}
            color={star < ratings ? '#fdd663' : '#d3d3d3'}
          />
        ))}
      </View>
      <Text style={styles.reviewDate}>{dateText}</Text>
      <Text style={styles.reviewDescription}>
        {item?.review_description || ''}
      </Text>
    </View>
  );
});

const MediaSkeleton = memo(function MediaSkeleton() {
  return (
    <View style={styles.skeletonContainer}>
      <View style={styles.skeletonMedia} />
      <View style={styles.skeletonLineLg} />
      <View style={styles.skeletonLineMd} />
      <View style={styles.skeletonLineSm} />
    </View>
  );
});

function ProductDetails() {
  useBackHandler();

  const confettiRef = useRef(null);
  const flatListRef = useRef(null);

  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const productFromParams = route?.params?.item || {};
  const productIdFromParams =
    productFromParams?._id || productFromParams?.product_id;

  const { dateSelection } = useDateContext();
  const { userDataFromContext } = useUserContext();
  const userId = userDataFromContext?._id;

  const cart = useSelector(state => state.cart);
  const techCart = useSelector(state => state.technicianCart);

  const [modalVisible, setModalVisible] = useState(false);
  const [product, setProductDetails] = useState({});
  const [isWishlist, setIsWishlist] = useState(false);
  const [wishlistItems, setWishlistItems] = useState(null);
  const [loadingWishlist, setLoadingWishlist] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [relevantProducts, setRelevantProducts] = useState([]);
  const [reviews, setReviews] = useState(productFromParams?.Reviews || []);
  const [allTechnician, setAllTechnician] = useState([]);

  const mediaList = useMemo(() => {
    const images = Array.isArray(product?.product_image)
      ? product.product_image
      : [];
    const video = product?.product_video ? [product.product_video] : [];
    return [...images, ...video];
  }, [product?.product_image, product?.product_video]);

  const selectedMainMedia = mediaList[activeIndex] || mediaList[0] || '';

  const averageRating = useMemo(() => {
    if (!reviews?.length) return 0;
    const total = reviews.reduce(
      (sum, review) => sum + (review?.ratings || 0),
      0,
    );
    return total / reviews.length;
  }, [reviews]);

  const inCart = useMemo(
    () => cart.some(item => item?.id === product?._id),
    [cart, product?._id],
  );
  const buttonText = inCart ? 'VIEW CART' : 'ADD TO CART';

  const filterCategoryTechnicians = useMemo(
    () =>
      (allTechnician || []).filter(
        item =>
          item?.category === product?.product_category &&
          item?.vendor_id === product?.vendor_id,
      ),
    [allTechnician, product?.product_category, product?.vendor_id],
  );

  const fetchProductDetails = useCallback(async () => {
    if (!productIdFromParams) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const res = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_PRODUCT_BY_ID}${productIdFromParams}`,
      );
      if (res.status === 200) {
        setProductDetails(res?.data?.product || {});
      }
    } catch (error) {
      console.log('fetchProductDetails Error =>', error);
    } finally {
      setIsLoading(false);
    }
  }, [productIdFromParams]);

  const fetchRelevantProducts = useCallback(
    async (pageNumber = 1, reset = false) => {
      try {
        const category = productFromParams?.product_category || '';
        const res = await axios.get(
          `${apiUrl.BASEURL}${apiUrl.GET_RELEVANT_PRODUCTS}?page=${pageNumber}&limit=10&product_category=${category}`,
        );
        if (res.status === 200) {
          const relevantItem = res?.data?.data || [];
          setRelevantProducts(prev =>
            reset ? relevantItem : [...prev, ...relevantItem],
          );
        }
      } catch (error) {
        console.log('fetchRelevantProducts Error =>', error);
      }
    },
    [productFromParams?.product_category],
  );

  const refreshReviews = useCallback(async () => {
    if (!productIdFromParams) {
      setReviews([]);
      return;
    }
    try {
      const response = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_REVIEW}${productIdFromParams}`,
      );
      setReviews(response?.data?.reviews || []);
    } catch (error) {
      console.log('refreshReviews error =>', error);
      setReviews([]);
    }
  }, [productIdFromParams]);

  const getUserWishlist = useCallback(async () => {
    if (!userId || !product?._id) {
      setLoadingWishlist(false);
      return;
    }
    try {
      setLoadingWishlist(true);
      const res = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_WISHLIST_BY_USERID}${userId}`,
      );
      if (res.status === 200) {
        const wishlist = res?.data?.wishlist || [];
        const existing = wishlist.find(
          ele => String(ele?.product_id) === String(product._id),
        );
        setWishlistItems(existing || null);
        setIsWishlist(!!existing);
      }
    } catch (error) {
      console.log('getUserWishlist Error =>', error);
    } finally {
      setLoadingWishlist(false);
    }
  }, [userId, product?._id]);

  useEffect(() => {
    fetchProductDetails();
  }, [fetchProductDetails]);

  useEffect(() => {
    fetchRelevantProducts(1, true);
  }, [fetchRelevantProducts]);

  useEffect(() => {
    refreshReviews();
  }, [refreshReviews]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const techRes = await axios.get(
          `${apiUrl.BASEURL}${apiUrl.GET_ALL_TECHNICIAN}`,
        );
        if (!cancelled && techRes.status === 200) {
          setAllTechnician(techRes?.data?.tech || []);
        }
      } catch (error) {
        console.log('Error fetching technician =>', error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    getUserWishlist();
  }, [getUserWishlist]);

  const handleScroll = useCallback(e => {
    const index = Math.round(e.nativeEvent.contentOffset.x / deviceWidth);
    setActiveIndex(index);
  }, []);

  const handleAddToCart = useCallback(() => {
    dispatch(addToCart(buildCartItem(product, dateSelection)));
    if (confettiRef.current) {
      confettiRef.current.start();
    }
    ToastAndroid.showWithGravity(
      'Added to cart',
      ToastAndroid.SHORT,
      ToastAndroid.CENTER,
    );
  }, [dispatch, product, dateSelection]);

  const addToCartForRelevantProduct = useCallback(
    item => {
      dispatch(
        addToCart(
          buildCartItem(item, dateSelection, {
            productCategory: item?.product_category,
          }),
        ),
      );
    },
    [dispatch, dateSelection],
  );

  const isTechInCart = useCallback(
    techId => techCart.some(item => item?.service_id === techId),
    [techCart],
  );

  const handleCheckboxChange = useCallback(
    tech => {
      if (!tech?._id) return;
      const existingTech = techCart.find(item => item?.service_id === tech._id);
      if (existingTech) {
        dispatch(removeTechFromCart({ service_id: tech._id }));
      } else {
        dispatch(
          addTechToCart({
            service_id: tech._id,
            category: tech.category,
            price: tech.price,
            service_name: tech.service_name,
            shop_name: tech.shop_name,
            vendor_id: tech.vendor_id,
            vendor_name: tech.vendor_name,
            eventStartDate: dateSelection?.startDate,
            eventEndDate: dateSelection?.endDate,
          }),
        );
      }
    },
    [dispatch, techCart, dateSelection],
  );

  const handleDecrementQuantity = useCallback(
    productId => {
      const productInCart = cart.find(item => item?.id === productId);
      if (!productInCart) return;
      if (productInCart.quantity === 1) {
        dispatch(removeFromCart({ id: productId }));
      } else {
        dispatch(decrementQuantity({ id: productId }));
      }
    },
    [cart, dispatch],
  );

  const handleButtonPress = useCallback(() => {
    if (inCart) {
      navigation.navigate('BottomTab', { screen: 'My Cart' });
    } else {
      handleAddToCart();
    }
  }, [inCart, navigation, handleAddToCart]);

  const openModal = useCallback(() => setModalVisible(true), []);

  const handleToggleWishlist = useCallback(async () => {
    if (!userId) {
      ToastAndroid.showWithGravity(
        'Please login first',
        ToastAndroid.SHORT,
        ToastAndroid.CENTER,
      );
      return;
    }
    if (!product?._id) {
      ToastAndroid.showWithGravity(
        'Product details not loaded yet',
        ToastAndroid.SHORT,
        ToastAndroid.CENTER,
      );
      return;
    }
    try {
      if (isWishlist) {
        const wishlistId = wishlistItems?._id;
        if (!wishlistId) {
          ToastAndroid.showWithGravity(
            'Wishlist item not found',
            ToastAndroid.SHORT,
            ToastAndroid.CENTER,
          );
          return;
        }
        const res = await axios.delete(
          `${apiUrl.BASEURL}${apiUrl.REMOVE_FROM_WISHLIST}${wishlistId}`,
          { headers: { 'Content-Type': 'application/json' } },
        );
        if (res.status === 200) {
          ToastAndroid.showWithGravity(
            res?.data?.message || 'Item removed from wishlist',
            ToastAndroid.SHORT,
            ToastAndroid.CENTER,
          );
          setIsWishlist(false);
          getUserWishlist();
        }
      } else {
        const res = await axios.post(
          `${apiUrl.BASEURL}${apiUrl.ADD_TO_WISHLIST}`,
          {
            product_name: product?.product_name,
            product_id: product?._id,
            product_image: product?.product_image || [],
            Reviews: productFromParams?.Reviews || [],
            product_price: product?.product_price,
            mrp_price: product?.mrp_rate,
            discount: product?.discount,
            user_id: userId,
          },
          { headers: { 'Content-Type': 'application/json' } },
        );
        if (res.status === 201) {
          ToastAndroid.showWithGravity(
            res?.data?.message || 'Item added to wishlist',
            ToastAndroid.SHORT,
            ToastAndroid.CENTER,
          );
          setIsWishlist(true);
          getUserWishlist();
        }
      }
    } catch (error) {
      console.log('handleToggleWishlist Error =>', error);
      ToastAndroid.showWithGravity(
        'Something went wrong',
        ToastAndroid.SHORT,
        ToastAndroid.CENTER,
      );
    }
  }, [
    userId,
    product,
    isWishlist,
    wishlistItems?._id,
    productFromParams?.Reviews,
    getUserWishlist,
  ]);

  const handleRemoveRelevantProduct = useCallback(selectedProduct => {
    setRelevantProducts(prev =>
      prev.filter(item => item?._id !== selectedProduct?._id),
    );
  }, []);

  const keyExtractor = useCallback((_, idx) => idx.toString(), []);

  const getItemLayout = useCallback(
    (_, index) => ({
      length: deviceWidth,
      offset: deviceWidth * index,
      index,
    }),
    [],
  );

  const renderMediaItem = useCallback(
    ({ item, index }) => (
      <MediaItem
        item={item}
        index={index}
        activeIndex={activeIndex}
        width={deviceWidth}
      />
    ),
    [activeIndex],
  );

  const handleWriteReview = useCallback(() => {
    navigation.navigate('ProductReview', {
      productId: product?._id,
      productImage: selectedMainMedia,
      refreshReviews,
    });
  }, [navigation, product?._id, selectedMainMedia, refreshReviews]);

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
        <StatusBar translucent barStyle="dark-content" />
        <DefaultHeader />
        <MediaSkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar translucent barStyle="dark-content" />
      <ScrollView>
        <DefaultHeader />

        <FlatList
          ref={flatListRef}
          data={mediaList}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={keyExtractor}
          onMomentumScrollEnd={handleScroll}
          initialNumToRender={1}
          maxToRenderPerBatch={1}
          windowSize={2}
          removeClippedSubviews={false}
          getItemLayout={getItemLayout}
          renderItem={renderMediaItem}
        />

        <View style={styles.bodyContainer}>
          <View>
            <Text style={styles.productName}>
              {product?.product_name || ''}
            </Text>

            <View style={styles.priceRow}>
              <Text style={styles.productPrice}>
                ₹{formatAmount(product?.product_price || 0)}
              </Text>
              <Text style={styles.productMrp}>
                ₹{formatAmount(product?.mrp_rate || 0)}
              </Text>
              {/* <View style={styles.perDayBadge}> */}
              <Text style={styles.perDayText}> / day</Text>
              {/* </View> */}
            </View>

            <View style={styles.ratingRow}>
              <AntDesign
                name="star"
                size={13}
                color="#EBB65B"
                style={{ marginLeft: 3, marginTop: 2 }}
              />
              <Text style={styles.ratingText}> {averageRating.toFixed(1)}</Text>
              <Text style={styles.ratingCount}>({reviews?.length || 0})</Text>
            </View>

            <ProductTab product={product} />

            <Text style={styles.sectionHeading}>Relevant Products</Text>
            <View style={{ marginVertical: 5 }}>
              <RelevantProducts
                relevantProducts={relevantProducts}
                handleDecrementQuantity={handleDecrementQuantity}
                AddToCartForRelevantProduct={addToCartForRelevantProduct}
                handleRemoveRelevantProduct={handleRemoveRelevantProduct}
              />
            </View>
          </View>

          <View style={{ marginTop: 20 }}>
            <Text style={styles.sectionHeading}>Customer Reviews</Text>

            {reviews?.length > 0 ? (
              reviews.map((item, index) => (
                <ReviewItem key={item?._id || index} item={item} />
              ))
            ) : (
              <Text style={styles.emptyReviews}>
                Be the first to review this product!
              </Text>
            )}

            <TouchableOpacity
              style={styles.writeReviewButton}
              onPress={handleWriteReview}
            >
              <Text style={styles.writeReviewText}>Write a review</Text>
              <EvilIcons name="pointer" size={25} color="black" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footerBar}>
        <TouchableOpacity
          onPress={handleToggleWishlist}
          disabled={loadingWishlist}
          style={styles.wishlistButton}
        >
          {loadingWishlist ? (
            <ActivityIndicator size="small" color="#C026D3" />
          ) : (
            <Octicons
              name={isWishlist ? 'heart-fill' : 'heart'}
              size={20}
              color="#C026D3"
            />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cartButton}
          onPress={
            filterCategoryTechnicians.length > 0 ? openModal : handleButtonPress
          }
        >
          {inCart && (
            <AntDesign
              name="shoppingcart"
              size={15}
              color="white"
              style={{ marginHorizontal: 3 }}
            />
          )}
          <Text style={styles.cartButtonText}>{buttonText}</Text>
        </TouchableOpacity>
      </View>

      <AddTechniciansModal
        modalVisible={modalVisible}
        setModalVisible={setModalVisible}
        product={product}
        filterCategoryTechnicians={filterCategoryTechnicians}
        handleCheckboxChange={handleCheckboxChange}
        handleButtonPress={handleButtonPress}
        isTechInCart={isTechInCart}
        buttonText={buttonText}
        inCart={inCart}
      />

      <ConfettiCannon
        count={20}
        origin={{ x: deviceWidth, y: deviceHeight / 10 }}
        autoStart={false}
        fadeOut
        explosionSpeed={300}
        fallSpeed={2500}
        ref={confettiRef}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mediaWrapper: {
    height: MEDIA_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  mediaLoader: {
    position: 'absolute',
    zIndex: 2,
  },
  mainMedia: {
    width: '100%',
    height: '100%',
  },
  errorFallback: {
    position: 'absolute',
  },
  bodyContainer: {
    marginBottom: 10,
    padding: 15,
  },
  productName: {
    fontSize: 15,
    color: 'black',
    fontFamily: 'Montserrat-Bold',
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  productPrice: {
    fontSize: 18,
    color: 'black',
    fontFamily: 'Montserrat-Bold',
  },
  productMrp: {
    fontSize: 10,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
    textDecorationLine: 'line-through',
    marginLeft: 5,
    // marginTop: 7,
  },
  perDayBadge: {
    backgroundColor: '#E44A4A',
    marginLeft: 5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderTopLeftRadius: 15,
    borderBottomRightRadius: 15,
  },
  perDayText: {
    fontSize: 10,
    color: 'red',
    fontFamily: 'Montserrat-Medium',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 13,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
  },
  ratingCount: {
    fontSize: 12,
    color: 'black',
    marginLeft: 3,
    fontFamily: 'Montserrat-Medium',
  },
  sectionHeading: {
    color: '#2c2c2c',
    fontSize: 15,
    fontFamily: 'Montserrat-SemiBold',
    marginTop: 20,
    marginBottom: 10,
  },
  reviewHeader: {
    flexDirection: 'row',
    marginTop: 10,
    alignItems: 'center',
  },
  reviewUser: {
    color: 'black',
    fontSize: 15,
    fontFamily: 'Montserrat-SemiBold',
    marginLeft: 10,
  },
  reviewDate: {
    color: '#616161',
    fontSize: 12,
    marginBottom: 1,
    marginTop: 2,
    fontFamily: 'Montserrat-Regular',
  },
  reviewDescription: {
    color: 'black',
    fontSize: 12,
    marginBottom: 1,
    marginTop: 5,
    fontFamily: 'Montserrat-Regular',
    lineHeight: 18,
  },
  emptyReviews: {
    fontSize: 13,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
  },
  writeReviewButton: {
    borderRadius: 20,
    borderColor: '#616161',
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 7,
    alignItems: 'center',
    marginTop: 25,
    marginHorizontal: 50,
  },
  writeReviewText: {
    fontSize: 13,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
  },
  footerBar: {
    flexDirection: 'row',
    elevation: 2,
    backgroundColor: 'white',
    padding: 15,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wishlistButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartButton: {
    backgroundColor: THEMECOLOR.mainColor,
    paddingVertical: 10,
    flex: 0.6,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartButtonText: {
    fontSize: 13,
    color: 'white',
    fontFamily: 'Montserrat-SemiBold',
    textAlign: 'center',
  },
  skeletonContainer: {
    padding: 15,
  },
  skeletonMedia: {
    width: '100%',
    height: MEDIA_HEIGHT,
    backgroundColor: '#ececec',
    borderRadius: 8,
    marginBottom: 16,
  },
  skeletonLineLg: {
    width: '70%',
    height: 18,
    backgroundColor: '#ececec',
    borderRadius: 4,
    marginBottom: 10,
  },
  skeletonLineMd: {
    width: '45%',
    height: 14,
    backgroundColor: '#ececec',
    borderRadius: 4,
    marginBottom: 10,
  },
  skeletonLineSm: {
    width: '30%',
    height: 12,
    backgroundColor: '#ececec',
    borderRadius: 4,
  },
});

export default ProductDetails;
