import React, {useState} from 'react';
import {View, Text, TouchableOpacity, Image, StyleSheet} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import ChairIcon from '../assets/wooden-chair.png';
import MicIcon from '../assets/mic-stand.png';
import SpeakerIcon from '../assets/spotlight1.png';
import TableIcon from '../assets/tablecloth.png';
import useBackHandler from '../utilities/useBackHandler';

const CreateProject = () => {
  useBackHandler();
  const [objects, setObjects] = useState([]);

  const addObject = type => {
    const newObject = {
      id: Date.now(),
      type,
      x: 100,
      y: 100,
      rotation: 0,
    };
    setObjects([...objects, newObject]);
  };

  const removeObjectOfType = type => {
    setObjects(prevObjects => prevObjects.filter(obj => obj.type !== type));
  };

  const handleRotate = id => {
    setObjects(prevObjects =>
      prevObjects.map(obj =>
        obj.id === id ? {...obj, rotation: (obj.rotation + 90) % 360} : obj,
      ),
    );
  };

  const renderIcon = type => {
    switch (type) {
      case 'table':
        return TableIcon;
      case 'chair':
        return ChairIcon;
      case 'mic':
        return MicIcon;
      case 'speaker':
        return SpeakerIcon;
      default:
        return null;
    }
  };

  return (
    <View style={styles.app}>
      <View style={styles.palette}>
        <Text style={styles.paletteTitle}>Object Palette</Text>
        {['table', 'chair', 'mic', 'speaker'].map(type => (
          <View key={type} style={styles.paletteItem}>
            <Image source={renderIcon(type)} style={styles.icon} />
            <TouchableOpacity
              onPress={() => addObject(type)}
              style={[styles.controlBtn, styles.addBtn]}>
              <AntDesign name="plus" size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => removeObjectOfType(type)}
              style={[styles.controlBtn, styles.removeBtn]}>
              <AntDesign name="minus" size={20} color="white" />
            </TouchableOpacity>
          </View>
        ))}
      </View>
      <View style={styles.canvas}>
        {objects.map(obj => (
          <TouchableOpacity
            key={obj.id}
            onLongPress={() => handleRotate(obj.id)}
            style={{
              position: 'absolute',
              top: obj.y,
              left: obj.x,
              transform: [{rotate: `${obj.rotation}deg`}],
            }}>
            <Image source={renderIcon(obj.type)} style={styles.object} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  app: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#f1f1f1',
  },
  palette: {
    width: 250,
    padding: 20,
    backgroundColor: '#ffffff',
    borderRightWidth: 2,
    borderColor: '#ccc',
  },
  paletteTitle: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  paletteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  icon: {
    width: 50,
    height: 50,
  },
  controlBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtn: {
    backgroundColor: '#28a745',
  },
  removeBtn: {
    backgroundColor: '#dc3545',
  },
  canvas: {
    flex: 1,
    backgroundColor: '#f4f4f9',
    position: 'relative',
  },
  object: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
  },
});

export default CreateProject;
