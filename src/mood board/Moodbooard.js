import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  BackHandler,
  Animated,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';

import AntDesign from 'react-native-vector-icons/AntDesign';
import Octicons from 'react-native-vector-icons/Octicons';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { height, width } = Dimensions.get('window');

// Dummy Image Assets
import One from '../assets/wooden-chair.png';
import Two from '../assets/mic-stand.png';
import Three from '../assets/spotlight1.png';
import Four from '../assets/tablecloth.png';
import Five from '../assets/tribune.png';
import Six from '../assets/theatre.png';
import THEMECOLOR from '../utilities/color';
import {
  GestureHandlerRootView,
  TapGestureHandler,
} from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import Draggable from 'react-native-draggable';

const Moodboard = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const captureMoodBoard = useRef(null);
  const moodBoardRef = useRef(null);

  const rotationRefs = useRef({});

  const projectName = route.params?.projectName || 'New Project1';
  const DRAFT_KEY = `@moodboard_${projectName}`;

  const [images, setImages] = useState([]);
  const [moodboardPosition, setMoodboardPosition] = useState({ x: 0, y: 0 });

  const [imagesboard, setImagesboard] = useState([
    { id: 1, image: One, name: 'Chair', quantity: 0 },
    { id: 2, image: Two, name: 'Mic-Stand', quantity: 0 },
    { id: 3, image: Three, name: 'Spotlight', quantity: 0 },
    { id: 4, image: Four, name: 'Tablecloth', quantity: 0 },
    { id: 5, image: Five, name: 'Tribune', quantity: 0 },
    { id: 6, image: Six, name: 'Theatre', quantity: 0 },
  ]);

  // Measure Moodboard Position
  const measureMoodboard = () => {
    if (moodBoardRef.current) {
      moodBoardRef.current.measure((fx, fy, width, height, px, py) => {
        setMoodboardPosition({ x: px, y: py });
      });
    }
  };

  const handleAddImage = (imageSource, quantity) => {
    // console.log('quantity in handleAddImage', quantity);
    if (quantity === 0) {
      Alert.alert('Quantity cannot be zero');
      return;
    }
    const newImages = [];
    for (let i = 0; i < quantity; i++) {
      const newImage = {
        id: images.length + 1 + i,
        uri: imageSource,
        x: 100,
        y: 100,
      };
      newImages.push(newImage);
    }
    setImages([...images, ...newImages]);
  };
  console.log('images', images.length);
  const incrementQuantity = id => {
    setImagesboard(
      imagesboard.map(image =>
        image.id === id ? { ...image, quantity: image.quantity + 1 } : image,
      ),
    );
  };

  const decrementQuantity = id => {
    setImagesboard(
      imagesboard.map(image =>
        image.id === id && image.quantity > 1
          ? { ...image, quantity: image.quantity - 1 }
          : image,
      ),
    );
  };

  const handleDoubleTap = id => {
    const rotation = rotationRefs.current[id];
    const currentValue = rotation.__getValue();
    const newValue = currentValue + 45;

    Animated.timing(rotation, {
      toValue: newValue,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  // const rotationInterpolate = rotation.interpolate({
  //   inputRange: [0, 360],
  //   outputRange: ['0deg', '360deg'],
  // });

  const handleDeleteImage = imageId => {
    setImages(images.filter(image => image.id !== imageId));
  };

  // Update Image Position (Relative to Moodboard)
  const updateImagePosition = (id, moveX, moveY) => {
    setImages(prevImages =>
      prevImages.map(img =>
        img.id === id
          ? {
              ...img,
              x: moveX - moodboardPosition.x,
              y: moveY - moodboardPosition.y,
            }
          : img,
      ),
    );
  };

  // Save Moodboard Data Manually
  const saveMoodboard = async () => {
    if (!Array.isArray(images) || images.length === 0) {
      Alert.alert('Moodboard should not be empty');
      return;
    }
    try {
      await AsyncStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ projectName, images }),
      );
      Alert.alert('Your moodboard has been saved!');
      navigation.goBack();
      console.log('✅ Moodboard saved!');
    } catch (error) {
      console.error('❌ Error saving moodboard:', error);
      Alert.alert('Error', 'Failed to save moodboard.');
    }
  };

  // Load Moodboard Data
  const loadMoodboard = async () => {
    try {
      const draft = await AsyncStorage.getItem(DRAFT_KEY);
      if (draft) {
        const parsedData = JSON.parse(draft);
        setImages(parsedData.images || []);
        console.log('📂 Moodboard loaded:', parsedData.images);
      }
    } catch (error) {
      console.error('❌ Error loading moodboard:', error);
    }
  };

  const resetBoard = async () => {
    try {
      await AsyncStorage.removeItem(DRAFT_KEY);
      setImages([]);
      console.log('moodboard reset');
    } catch (error) {
      console.log('error on resetting moodboard', error);
    }
  };

  const confirmExit = () => {
    Alert.alert('Save Moodboard?', 'Do you want to save before exiting?', [
      {
        text: 'No',
        onPress: () => navigation.goBack(),
        style: 'cancel',
      },
      {
        text: 'Yes',
        onPress: () => {
          saveMoodboard();
        },
      },
    ]);
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        Alert.alert(
          'Save Moodboard?',
          'Do you want to save before exiting?',
          [
            {
              text: 'Cancel',
              onPress: () => navigation.goBack(),
              style: 'cancel',
            },
            { text: 'Yes', onPress: () => saveMoodboard() },
          ],
          { cancelable: false },
        );
        return true;
      },
    );

    // Clean up the event listener
    return () => backHandler.remove();
  }, [images]);

  // Load Draft on Component Mount
  useEffect(() => {
    loadMoodboard();
  }, []);

  useEffect(() => {
    setTimeout(measureMoodboard, 500); // Wait to measure after rendering
  }, []);

  const confirmDeleteImage = imageId => {
    Alert.alert(
      'Delete Image',
      'Are you sure you want to delete this image?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          onPress: () => handleDeleteImage(imageId),
          style: 'destructive',
        },
      ],
      { cancelable: true },
    );
  };

  const shareMoodBoardImage = async () => {
    try {
      const uri = await captureMoodBoard.current.capture();
      if (!uri) {
        console.log('ViewShot capture returned null URI.');
        Alert.alert('Error', 'Failed to capture mood board image.');
        return;
      }
      console.log('Captured URI:', uri);

      const filePath = `${
        RNFS.DocumentDirectoryPath
      }/Moodboard_${projectName}_${Date.now()}.jpg`;
      try {
        await RNFS.copyFile(uri, filePath);
      } catch (copyError) {
        console.log('CopyFile error:', copyError);
        Alert.alert('Error', 'Failed to save mood board image.');
        return;
      }

      // Confirm file exists before sharing
      const exists = await RNFS.exists(filePath);
      if (!exists) {
        console.log('File does not exist at:', filePath);
        Alert.alert('Error', 'Mood board image file not found.');
        return;
      }

      await Share.open({
        title: 'Share Moodboard Image',
        url: uri,
        type: 'image/jpeg',
        subject: 'My Moodboard',
      });
    } catch (error) {
      console.log('Error sharing image:', error);
      Alert.alert('Error', 'Could not share mood board image.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar translucent barStyle="dark-content" />
      <View style={[styles.header]}>
        <TouchableOpacity
          onPress={
            confirmExit
            // () => navigation.goBack()
          }
        >
          <Ionicons name="chevron-back-sharp" size={25} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerText}>
          {/* Mood Board */}
          {projectName}
        </Text>

        <TouchableOpacity onPress={resetBoard} style={styles.saveButton}>
          <Text style={styles.saveButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.container}>
        <View
          style={{
            position: 'absolute',
            right: 10,
            top: 20,
            zIndex: 1,
            backgroundColor: '#373737',
            borderRadius: 15,
          }}
        >
          <TouchableOpacity onPress={saveMoodboard} style={{ margin: 5 }}>
            <AntDesign
              name="save"
              style={{ marginTop: 3 }}
              color="white"
              size={25}
            />
          </TouchableOpacity>
          <View
            style={{
              borderColor: '#f0f0f0',
              borderWidth: 0.4,
              marginVertical: 10,
            }}
          ></View>
          <TouchableOpacity
            onPress={shareMoodBoardImage}
            style={{ marginLeft: 8, marginVertical: 3, marginBottom: 10 }}
          >
            <Octicons name="share-android" color="white" size={18} />
          </TouchableOpacity>
        </View>
        <GestureHandlerRootView style={{ flex: 1 }}>
          {/* <ViewShot
            ref={captureMoodBoard}
            options={{ format: 'jpg', quality: 0.9 }}> */}
          <View
            ref={moodBoardRef}
            onLayout={measureMoodboard}
            style={styles.poster}
          >
            {images.map((image, index) => {
              if (!rotationRefs.current[image.id]) {
                rotationRefs.current[image.id] = new Animated.Value(0);
              }

              const rotate = rotationRefs.current[image.id].interpolate({
                inputRange: [0, 360],
                outputRange: ['0deg', '360deg'],
              });
              return (
                <Draggable
                  key={image.id}
                  x={image.x}
                  y={image.y}
                  renderSize={100}
                  renderColor="transparent"
                  shouldReverse={false}
                  style={{ flexDirection: 'column' }}
                  onPressOut={() => {}}
                  onRelease={() => {}}
                  onDrag={(e, gestureState) => {}}
                  onLongPress={() => handleDeleteImage(image.id)}
                >
                  <TapGestureHandler
                    numberOfTaps={2}
                    onActivated={() => handleDoubleTap(image.id)}
                  >
                    <Animated.View style={{ transform: [{ rotate }] }}>
                      <Image source={image.uri} style={styles.image} />
                    </Animated.View>
                  </TapGestureHandler>
                </Draggable>
              );
            })}
          </View>
          {/* </ViewShot> */}
        </GestureHandlerRootView>
        <View style={styles.wrapper}>
          <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
            {imagesboard.map(data => (
              <View
                key={data.id}
                style={{
                  alignContent: 'center',
                  borderRightColor: '#cfcfcf',
                  borderRightWidth: 1,
                }}
              >
                <View style={styles.imageContainer}>
                  <TouchableOpacity>
                    <Image source={data.image} style={styles.dropImages} />
                  </TouchableOpacity>
                  <View style={styles.quantityControls}>
                    <TouchableOpacity
                      onPress={() => incrementQuantity(data.id)}
                    >
                      <AntDesign
                        style={styles.quantityButton}
                        name="pluscircleo"
                        color="black"
                        size={25}
                      />
                    </TouchableOpacity>
                    <Text style={styles.quantityText}>{data.quantity}</Text>
                    <TouchableOpacity
                      onPress={() => decrementQuantity(data.id)}
                    >
                      <AntDesign
                        style={styles.quantityButton}
                        name="minuscircleo"
                        color="black"
                        size={25}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
                <TouchableOpacity
                  style={{
                    paddingVertical: 2,
                    borderRadius: 10,
                    marginTop: 10,
                    marginHorizontal: 5,
                    backgroundColor: 'white',
                  }}
                  onPress={() => handleAddImage(data.image, data.quantity)}
                >
                  <Text
                    style={{
                      color: 'black',
                      fontSize: 12,
                      fontFamily: 'Montserrat-Medium',
                      textAlign: 'center',
                    }}
                  >
                    Add
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    backgroundColor: 'white',
    alignItems: 'center',
    elevation: 3,
    padding: 10,
  },
  headerText: {
    fontSize: 13,
    marginLeft: 10,
    fontFamily: 'Montserrat-Bold',
    color: 'black',
  },
  saveButton: {
    marginLeft: 'auto',
    padding: 5,
    backgroundColor: THEMECOLOR.mainColor,
    borderRadius: 5,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Montserrat-SemiBold',
  },
  poster: { width: '100%', height: height - 70, backgroundColor: 'white' },
  placementImage: { width: 40, height: 40 },
  wrapper: {
    backgroundColor: '#e6e6e6',
    padding: 10,
    position: 'absolute',
    width: '100%',
    bottom: 0,
  },
  imageContainer: {
    flexBasis: '30%',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  placementImage: {
    width: 35,
    height: 35,
    // backgroundColor: 'yellow',
  },
  dropImages: {
    width: 35,
    height: 35,
    marginLeft: 4,
    alignSelf: 'center',
  },
  quantityControls: {
    marginTop: 10,
  },
  quantityButton: {
    fontSize: 16,
    fontFamily: 'Montserrat-Medium',
    paddingHorizontal: 10,
    color: 'black',
  },
  quantityText: {
    fontSize: 16,
    textAlign: 'center',
    marginHorizontal: 10,
    fontFamily: 'Montserrat-Regular',
    color: 'black',
  },
  addButton: { alignItems: 'center', margin: 5 },
  image: { width: 50, height: 50 },
  addText: {
    fontSize: 12,
    textAlign: 'center',
    fontFamily: 'Montserrat-Medium',
  },
});

export default Moodboard;
