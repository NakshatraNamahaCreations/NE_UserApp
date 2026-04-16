import React, {useState, useRef, useEffect, useReducer} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions, 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNavigation, useRoute} from '@react-navigation/native';
import {CameraRoll} from '@react-native-camera-roll/camera-roll';
// import ViewShot from 'react-native-view-shot';
import Draggable from 'react-native-draggable';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Octicons from 'react-native-vector-icons/Octicons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import THEMECOLOR from '../utilities/color';

const {height, width} = Dimensions.get('window');

// Dummy Image Assets
import One from '../assets/wooden-chair.png';
import Two from '../assets/mic-stand.png';
import Three from '../assets/spotlight1.png';
import Four from '../assets/tablecloth.png';
import Five from '../assets/tribune.png';
import Six from '../assets/theatre.png';

const Dashboard = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const captureMoodBoard = useRef(null);
  const moodBoardRef = useRef(null);

  const projectName = route.params?.projectName || 'New Project1';
  const DRAFT_KEY = `@moodboard_${projectName}`;

  // UseReducer for better state management
  const initialState = {
    images: [],
    imagesboard: [
      {id: 1, image: One, name: 'Chair', quantity: 0},
      {id: 2, image: Two, name: 'Mic-Stand', quantity: 0},
      {id: 3, image: Three, name: 'Spotlight', quantity: 0},
      {id: 4, image: Four, name: 'Tablecloth', quantity: 0},
      {id: 5, image: Five, name: 'Tribune', quantity: 0},
      {id: 6, image: Six, name: 'Theatre', quantity: 0},
    ],
  };

  const reducer = (state, action) => {
    switch (action.type) {
      case 'SET_IMAGES':
        return {...state, images: action.payload};
      case 'UPDATE_QUANTITY':
        return {
          ...state,
          imagesboard: state.imagesboard.map(image =>
            image.id === action.payload.id
              ? {...image, quantity: action.payload.quantity}
              : image,
          ),
        };
      case 'ADD_IMAGE':
        return {...state, images: [...state.images, action.payload]};
      default:
        return state;
    }
  };

  const [state, dispatch] = useReducer(reducer, initialState);
  const {images, imagesboard} = state;

  const [moodboardPosition, setMoodboardPosition] = useState({x: 0, y: 0});

  const measureMoodboard = () => {
    if (moodBoardRef.current) {
      moodBoardRef.current.measure((fx, fy, width, height, px, py) => {
        setMoodboardPosition({x: px, y: py});
      });
    }
  };

  // Update Image Position (Relative to Moodboard)
  const updateImagePosition = (id, moveX, moveY) => {
    dispatch({
      type: 'SET_IMAGES',
      payload: images.map(img =>
        img.id === id
          ? {
              ...img,
              x: Math.min(Math.max(moveX - moodboardPosition.x, 0), width - 50), // Prevent going out of bounds
              y: Math.min(
                Math.max(moveY - moodboardPosition.y, 0),
                height - 50,
              ), // Prevent going out of bounds
            }
          : img,
      ),
    });
  };

  // Save Moodboard Data Manually
  const saveMoodboard = async () => {
    try {
      await AsyncStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({projectName, images}),
      );
      Alert.alert('Saved', 'Your moodboard has been saved!');
    } catch (error) {
      console.error('Error saving moodboard:', error);
      Alert.alert('Error', 'Failed to save moodboard.');
    }
  };

  // Load Moodboard Data
  const loadMoodboard = async () => {
    try {
      const draft = await AsyncStorage.getItem(DRAFT_KEY);
      if (draft) {
        const parsedData = JSON.parse(draft);
        dispatch({type: 'SET_IMAGES', payload: parsedData.images || []});
      }
    } catch (error) {
      console.error('Error loading moodboard:', error);
    }
  };

  // Confirm Before Exiting
  const confirmExit = () => {
    Alert.alert('Save Moodboard?', 'Do you want to save before exiting?', [
      {
        text: 'No',
        onPress: () => navigation.goBack(),
        style: 'cancel',
      },
      {
        text: 'Yes',
        onPress: async () => {
          saveMoodboard();
          navigation.goBack();
        },
      },
    ]);
  };

  // Load Draft on Component Mount
  useEffect(() => {
    loadMoodboard();
  }, []);

  useEffect(() => {
    setTimeout(measureMoodboard, 500); // Wait to measure after rendering
  }, []);

  // Share Moodboard Image
  const shareMoodBoardImage = async () => {
    try {
      const uri = await captureMoodBoard.current.capture();
      const filePath = `${
        RNFS.DocumentDirectoryPath
      }/Moodboard_${projectName}_${Date.now()}.jpg`;
      await RNFS.copyFile(uri, filePath);
      await Share.open({
        title: 'Share Moodboard Image',
        url: 'file://' + filePath,
        type: 'image/jpeg',
        subject: 'My Moodboard',
      });
    } catch (error) {
      console.log('Error sharing image:', error);
    }
  };

  // Increment Quantity
  const incrementQuantity = id => {
    console.log('id', id);
    dispatch({
      type: 'UPDATE_QUANTITY',
      payload: {
        id,
        quantity: imagesboard.find(img => img.id === id).quantity + 1,
      },
    });
  };

  // Decrement Quantity
  const decrementQuantity = id => {
    dispatch({
      type: 'UPDATE_QUANTITY',
      payload: {
        id,
        quantity: Math.max(
          imagesboard.find(img => img.id === id).quantity - 1,
          1,
        ),
      },
    });
  };

  // Handle Add Image
  const handleAddImage = (imageSource, quantity) => {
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
    dispatch({type: 'ADD_IMAGE', payload: newImages});
  };

  return (
    <>
      <View style={styles.header}>
        <TouchableOpacity onPress={confirmExit}>
          <Ionicons name="chevron-back-sharp" size={25} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerText}>{projectName}</Text>
        <TouchableOpacity onPress={saveMoodboard} style={styles.saveButton}>
          <Text style={styles.saveButtonText}>Save Progress</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.container}>
        {/* <ViewShot
          ref={captureMoodBoard}
          options={{format: 'jpg', quality: 0.9}}>
          <View
            ref={moodBoardRef}
            onLayout={measureMoodboard}
            style={styles.poster}>
            {images.map((image, index) => (
              <Draggable
                key={`${image.id}+${index + 1}`}
                x={image.x}
                y={image.y}
                onDragRelease={(event, gestureState) => {
                  updateImagePosition(
                    image.id,
                    gestureState.moveX,
                    gestureState.moveY,
                  );
                }}
                onLongPress={() =>
                  dispatch({
                    type: 'SET_IMAGES',
                    payload: images.filter(img => img.id !== image.id),
                  })
                }>
                <Image
                  source={
                    image.uri
                      ? {uri: image.uri}
                      : require('../assets/wooden-chair.png')
                  }
                  style={styles.placementImage}
                />
               </Draggable>
            ))}
          </View>
        </ViewShot> */}

        <View style={styles.wrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {imagesboard.map(data => (
              <View key={data.id} style={styles.imageContainer}>
                <TouchableOpacity>
                  <Image source={data.image} style={styles.dropImages} />
                </TouchableOpacity>
                <View style={styles.quantityControls}>
                  <TouchableOpacity onPress={() => incrementQuantity(data.id)}>
                    <AntDesign
                      style={styles.quantityButton}
                      name="pluscircleo"
                      size={25}
                    />
                  </TouchableOpacity>
                  <Text style={styles.quantityText}>{data.quantity}</Text>
                  <TouchableOpacity onPress={() => decrementQuantity(data.id)}>
                    <AntDesign
                      style={styles.quantityButton}
                      name="minuscircleo"
                      size={25}
                    />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  onPress={() => handleAddImage(data.image, data.quantity)}
                  style={styles.addButton}>
                  <Text style={styles.addText}>Add</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </>
  );
};
const styles = StyleSheet.create({
  container: {flex: 1},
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
  poster: {width: '100%', height: height - 70, backgroundColor: 'white'},
  placementImage: {width: 40, height: 40},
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
  addButton: {alignItems: 'center', margin: 5},
  image: {width: 50, height: 50},
  addText: {fontSize: 12, textAlign: 'center', fontFamily: 'Montserrat-Medium'},
});

export default Dashboard;
