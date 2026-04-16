import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  Image,
  Dimensions,
  StyleSheet,
  Text,
  RefreshControl,
} from 'react-native';
import { BannerSkeleton } from '../Loaders/ContentLoader';
import axios from 'axios';
import { apiUrl } from '../../api-services/api-constants';
import THEMECOLOR from '../../utilities/color';
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const AutoScrollingBanner = ({ refreshKey }) => {
  const [refreshing, setRefreshing] = useState(false);
  const scrollViewRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [allBanners, setAllBanners] = useState([]);

  const fetchBanners = async () => {
    try {
      const bannerRes = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_ALL_BANNERS}`,
      );
      if (bannerRes.status === 200) {
        setAllBanners(bannerRes.data.data);
      }
    } catch (error) {
      console.log('Error fetching banners:', error);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, [refreshKey]);

  // useFocusEffect(
  //   useCallback(() => {
  //     setRefreshing(true);
  //     try {
  //       fetchBanners();
  //     } catch (error) {
  //       console.log('Error re-fetching vendors:', error);
  //     } finally {
  //       setRefreshing(false);
  //     }
  //   }, []),
  // );

  useEffect(() => {
    if (allBanners.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex(prevIndex => {
        const nextIndex = (prevIndex + 1) % allBanners.length;
        scrollViewRef.current?.scrollTo({
          x: nextIndex * width, // Corrected width calculation
          animated: true,
        });
        return nextIndex;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [allBanners]);

  const onChange = event => {
    if (!event?.nativeEvent?.contentOffset) return; // Prevent errors when event is undefined

    const slide = Math.ceil(
      event.nativeEvent.contentOffset.x /
      event.nativeEvent.layoutMeasurement.width,
    );

    if (slide !== currentIndex) {
      setCurrentIndex(slide);
    }
  };

  return (
    <View style={{ marginTop: 10 }}>
      <ScrollView
        // refreshControl={
        //   <RefreshControl refreshing={refreshing} onRefresh={fetchBanners} />
        // }
        ref={scrollViewRef}
        onScroll={({ nativeEvent }) => onChange(nativeEvent)}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        scrollEventThrottle={16} // Improves scrolling smoothness
      >
        {allBanners.length > 0 ? (
          allBanners.map(ele => (
            <View key={ele._id} style={{ width }}>
              {/* Ensures full width */}
              <Image
                style={{
                  width: width - 20, // Use full screen width
                  height: 200,
                  borderRadius: 15,
                  resizeMode: 'stretch',
                  marginHorizontal: 10,
                }}
                source={{ uri: ele.banner_image }}
              />
            </View>
          ))
        ) : (
          <BannerSkeleton />
        )}
      </ScrollView>
      <View style={styles.wrapDot}>
        {allBanners.map((_, index) => (
          <Text
            key={index}
            style={currentIndex === index ? styles.dotActive : styles.dot}>
            ●
          </Text>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapDot: {
    // position: 'absolute',
    // bottom: 10,s
    flexDirection: 'row',
    alignSelf: 'center',
  },
  dotActive: {
    margin: 3,
    color: THEMECOLOR.mainColor,
    fontSize: 15,
  },
  dot: {
    margin: 3,
    color: '#888',
    fontSize: 15,
  },
});

export default AutoScrollingBanner;
