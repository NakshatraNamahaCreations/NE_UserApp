import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  FlatList,
} from 'react-native';
import React, { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
// import {SafeAreaView} from 'react-native-safe-area-context';

export default function VendorDisplay({ nearByVendors }) {
  const navigation = useNavigation();

  const renderVendorsList = useCallback(({ item: vendor }) => {
    return (
      <Pressable
        style={{ marginTop: 15, paddingHorizontal: 10, width: 130 }}
        onPress={() => {
          if (vendor.profession !== 'Vendor & Seller') {
            navigation.navigate('ServiceDetails', {
              serviceDetails: vendor,
            });
          } else {
            navigation.navigate('VendorProfile', { vendorProfile: vendor });
          }
        }}
      >
        <Image
          style={styles.bannerImage}
          source={{ uri: vendor?.shop_image_or_logo }}
        />
        <View style={styles.vendorDe}>
          <View style={{ paddingLeft: 0 }}>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{
                fontSize: 10,
                color: '#6b1500',
                fontFamily: 'Montserrat-SemiBold',
              }}
            >
              ● {vendor?.vendor_name}
            </Text>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{
                fontSize: 13,
                color: '#363636',
                fontFamily: 'Montserrat-SemiBold',
              }}
            >
              {vendor?.shop_name}
              {vendor?.vendor_name}
            </Text>
            <Text
              style={{
                fontSize: 10,
                color: '#373737',
                marginTop: 3,
                fontFamily: 'Montserrat-SemiBold',
              }}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {vendor?.address[0]?.cityDownVillage}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }, []);
  // console.log('nearByVendors', nearByVendors);
  return (
    <View>
      {/* <StatusBar translucent barStyle="dark-content" /> */}
      {nearByVendors.length === 0 ? (
        // If no vendors are available
        <Text
          style={{
            color: 'gray',
            fontSize: 13,
            fontFamily: 'Montserrat-Medium',
            textAlign: 'center',
            marginVertical: 10,
          }}
        >
          No vendors available
        </Text>
      ) : (
        <FlatList
          data={nearByVendors}
          keyExtractor={(item, index) => `${item._id}-${index}`}
          renderItem={renderVendorsList}
          horizontal
          showsHorizontalScrollIndicator={false}
          // onEndReached={loadMoreVendor}
          onEndReachedThreshold={0.5}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          removeClippedSubviews={true}
          windowSize={5}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bannerImage: {
    width: '100%',
    height: 150,
    borderRadius: 15,
    marginHorizontal: 7,
  },
  vendorDe: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    width: 110,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'black',
    opacity: 0.5,
  },
});
