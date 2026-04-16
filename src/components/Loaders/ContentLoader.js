import {Dimensions, View} from 'react-native';
import ContentLoader, {Rect} from 'react-content-loader/native';

const {width} = Dimensions.get('window');
const BannerSkeleton = () => (
  <View style={{flexDirection: 'row', paddingVertical: 15}}>
    {[1, 2, 3].map((_, index) => (
      <ContentLoader
        key={index}
        speed={1.5}
        width={width}
        height={200}
        viewBox="0 0 250 120"
        backgroundColor="#ddd"
        foregroundColor="#ecebeb"
        style={{marginRight: 10, borderRadius: 10}}>
        <Rect x="0" y="0" rx="10" ry="10" width="250" height="120" />
      </ContentLoader>
    ))}
  </View>
);

const ProductLoader = () => (
  <ContentLoader
    speed={2}
    width={150}
    height={200}
    viewBox="0 0 150 200"
    backgroundColor="#ddd"
    foregroundColor="#ecebeb">
    <Rect x="0" y="0" rx="10" ry="10" width="150" height="150" />
    <Rect x="0" y="160" rx="5" ry="5" width="120" height="10" />
    <Rect x="0" y="180" rx="5" ry="5" width="60" height="10" />
  </ContentLoader>
);

const VendorLoader = () => (
  <ContentLoader
    speed={2}
    width={150}
    height={200}
    viewBox="0 0 150 200"
    backgroundColor="#ddd"
    foregroundColor="#ecebeb">
    <Rect x="0" y="0" rx="10" ry="10" width="150" height="150" />
    <Rect x="0" y="160" rx="5" ry="5" width="120" height="10" />
    <Rect x="0" y="180" rx="5" ry="5" width="60" height="10" />
  </ContentLoader>
);
const ServiceLoader = () => (
  <ContentLoader
    speed={2}
    width="48%"
    // aspectRatio={1.1}
    height={200}
    viewBox="0 0 150 200"
    backgroundColor="#ddd"
    foregroundColor="#ecebeb">
    <Rect x="0" y="0" rx="10" ry="10" width="150" height="150" />
    {/* <Rect x="0" y="160" rx="5" ry="5" width="120" height="10" /> */}
    {/* <Rect x="0" y="180" rx="5" ry="5" width="60" height="10" /> */}
  </ContentLoader>
);
const AllProductLoader = () => (
  <ContentLoader
    speed={2}
    // aspectRatio={1.1}
    width={180}
    height={200}
    viewBox="0 0 150 200"
    backgroundColor="#ddd"
    foregroundColor="#ecebeb">
    <Rect x="0" y="0" rx="10" ry="10" width="150" height="150" />
    <Rect x="0" y="160" rx="5" ry="5" width="120" height="10" />
    <Rect x="0" y="180" rx="5" ry="5" width="60" height="10" />
  </ContentLoader>
);

const ServiceLoaderList = () => (
  <ContentLoader
    speed={2}
    width={width}
    height={200}
    viewBox="0 0 400 200"
    backgroundColor="#ddd"
    foregroundColor="#ecebeb">
    <Rect x="0" y="0" rx="10" ry="10" width={width} height="150" />
    <Rect x="0" y="160" rx="5" ry="5" width="120" height="10" />
    <Rect x="0" y="180" rx="5" ry="5" width="60" height="10" />
  </ContentLoader>
);
const HomeSkeleton = () => (
  <View style={{flex: 1, backgroundColor: '#f5f5f5', paddingHorizontal: 15}}>
    {/* Banner skeleton */}
    <ContentLoader
      speed={1.5}
      width={width - 30}
      height={180}
      viewBox={`0 0 ${width - 30} 180`}
      backgroundColor="#ddd"
      foregroundColor="#ecebeb"
      style={{marginTop: 10, borderRadius: 10}}>
      <Rect x="0" y="0" rx="10" ry="10" width={width - 30} height="180" />
    </ContentLoader>

    {/* Categories title */}
    <ContentLoader
      speed={1.5}
      width={120}
      height={20}
      viewBox="0 0 120 20"
      backgroundColor="#ddd"
      foregroundColor="#ecebeb"
      style={{marginTop: 15}}>
      <Rect x="0" y="0" rx="4" ry="4" width="120" height="16" />
    </ContentLoader>

    {/* Category circles */}
    <View style={{flexDirection: 'row', marginTop: 10}}>
      {[1, 2, 3, 4, 5].map((_, i) => (
        <ContentLoader
          key={i}
          speed={1.5}
          width={80}
          height={90}
          viewBox="0 0 80 90"
          backgroundColor="#ddd"
          foregroundColor="#ecebeb">
          <Rect x="10" y="0" rx="30" ry="30" width="60" height="60" />
          <Rect x="10" y="68" rx="4" ry="4" width="60" height="10" />
        </ContentLoader>
      ))}
    </View>

    {/* Featured Products title */}
    <ContentLoader
      speed={1.5}
      width={160}
      height={20}
      viewBox="0 0 160 20"
      backgroundColor="#ddd"
      foregroundColor="#ecebeb"
      style={{marginTop: 10}}>
      <Rect x="0" y="0" rx="4" ry="4" width="160" height="16" />
    </ContentLoader>

    {/* Product cards row */}
    <View style={{flexDirection: 'row', marginTop: 10}}>
      {[1, 2, 3].map((_, i) => (
        <ContentLoader
          key={i}
          speed={1.5}
          width={150}
          height={200}
          viewBox="0 0 150 200"
          backgroundColor="#ddd"
          foregroundColor="#ecebeb"
          style={{marginRight: 10}}>
          <Rect x="0" y="0" rx="10" ry="10" width="140" height="140" />
          <Rect x="0" y="150" rx="4" ry="4" width="120" height="12" />
          <Rect x="0" y="170" rx="4" ry="4" width="80" height="12" />
        </ContentLoader>
      ))}
    </View>

    {/* Vendors title */}
    <ContentLoader
      speed={1.5}
      width={140}
      height={20}
      viewBox="0 0 140 20"
      backgroundColor="#ddd"
      foregroundColor="#ecebeb"
      style={{marginTop: 10}}>
      <Rect x="0" y="0" rx="4" ry="4" width="140" height="16" />
    </ContentLoader>

    {/* Vendor cards row */}
    <View style={{flexDirection: 'row', marginTop: 10}}>
      {[1, 2, 3].map((_, i) => (
        <ContentLoader
          key={i}
          speed={1.5}
          width={150}
          height={180}
          viewBox="0 0 150 180"
          backgroundColor="#ddd"
          foregroundColor="#ecebeb"
          style={{marginRight: 10}}>
          <Rect x="0" y="0" rx="10" ry="10" width="140" height="130" />
          <Rect x="0" y="140" rx="4" ry="4" width="110" height="12" />
          <Rect x="0" y="160" rx="4" ry="4" width="70" height="12" />
        </ContentLoader>
      ))}
    </View>
  </View>
);

export {
  BannerSkeleton,
  ProductLoader,
  VendorLoader,
  ServiceLoader,
  AllProductLoader,
  ServiceLoaderList,
  HomeSkeleton,
};
