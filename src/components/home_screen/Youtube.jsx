import React, {useCallback, useEffect, useState} from 'react';
import {
  FlatList,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import {apiUrl} from '../../api-services/api-constants';
import axios from 'axios';
import {BannerSkeleton} from '../Loaders/ContentLoader';

const {width} = Dimensions.get('window');

const Youtube = () => {
  const [allVideos, setAllVideo] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const getYoutubeVideo = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const youtubeRes = await axios.get(
        `${apiUrl.BASEURL}${apiUrl.GET_YOUTUBE_VIDEO_LINK}`,
      );
      if (youtubeRes.status === 200) {
        setAllVideo(youtubeRes.data.data);
      }
    } catch (error) {
      console.log('error', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getYoutubeVideo();
  }, []);

  // Utility function to extract YouTube video ID
  const extractVideoID = url => {
    const regex = /(?:\?v=|&v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const renderVideo = useCallback(({item}) => {
    const videoID = extractVideoID(item.video_link);
    return (
      <View key={item._id} style={styles.itemCard}>
        <YoutubePlayer height={250} play={false} videoId={videoID} />
      </View>
    );
  }, []);

  return (
    <View style={{marginTop: 20}}>
      {isLoading ? (
        <FlatList
          data={[1, 2, 3, 4, 5]}
          keyExtractor={(item, index) => `loader-${index}`}
          renderItem={() => <BannerSkeleton />}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      ) : (
        <FlatList
          data={allVideos}
          keyExtractor={(item, index) => `${item._id}-${index}`}
          renderItem={renderVideo}
          horizontal
          showsHorizontalScrollIndicator={false}
          onEndReachedThreshold={0.5}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          removeClippedSubviews={true}
          windowSize={5}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  itemCard: {
    width: width - 25,
    height: 250,
    borderRadius: 15,
    marginHorizontal: 5,
    // resizeMode: 'cover',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },
});

export default Youtube;
