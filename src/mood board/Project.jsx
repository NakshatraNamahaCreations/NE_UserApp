import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  TextInput,
  Alert, 
  StatusBar,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {Modal} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useMoodBoardProvider} from '../utilities/moodBoardContext';
import AntDesign from 'react-native-vector-icons/AntDesign';
import useBackHandler from '../utilities/useBackHandler';
import {SafeAreaView} from 'react-native-safe-area-context';

export default function Project() {
  useBackHandler();
  const navigation = useNavigation();
  const [projectName, setProjectName] = useState('');
  const [isOpenModal, setIsOpenModal] = useState(false);
  const {moodBoardContext, setMoodBoardContext, clearMoodBoardContext} =
    useMoodBoardProvider();

  useEffect(() => {
    const getMoodBoardList = async () => {
      try {
        const moodBoardData = await AsyncStorage.getItem('moodBoard');
        console.log('moodBoardData in AsyncStorage', moodBoardData);
        if (moodBoardData) {
          try {
            const parsedData = JSON.parse(moodBoardData);
            setMoodBoardContext(Array.isArray(parsedData) ? parsedData : []);
          } catch (error) {
            console.error('Invalid JSON in AsyncStorage', error);
            await AsyncStorage.removeItem('moodBoard'); // Reset corrupted data
          }
        }
      } catch (error) {
        console.error('Failed to load mood board list', error);
      }
    };
    getMoodBoardList();
  }, []);

  // const saveProject = async () => {
  //   try {
  //     const existingProjects = await AsyncStorage.getItem('moodBoard');
  //     let updatedProjects = existingProjects
  //       ? JSON.parse(existingProjects)
  //       : [];

  //     // Find if project already exists
  //     const existingProjectIndex = updatedProjects.findIndex(
  //       project => project.name === projectName,
  //     );

  //     const timestamp = new Date().toISOString(); // Current time in ISO format

  //     if (existingProjectIndex !== -1) {
  //       // If project exists, update its updatedAt field
  //       updatedProjects[existingProjectIndex].updatedAt = timestamp;
  //     } else {
  //       // If it's a new project, add it with createdAt and updatedAt fields
  //       updatedProjects.push({
  //         name: projectName,
  //         createdAt: timestamp,
  //         updatedAt: timestamp,
  //       });
  //     }

  //     console.log('updatedProjects', updatedProjects);

  //     await AsyncStorage.setItem('moodBoard', JSON.stringify(updatedProjects));
  //     setMoodBoardContext(updatedProjects);

  //     navigation.navigate('moodboard', {
  //       projectName: projectName,
  //     });

  //     setIsOpenModal(false);
  //     setProjectName('');
  //   } catch (error) {
  //     console.error('Failed to save project', error);
  //     Alert.alert('Error', 'Failed to save the project. Please try again.');
  //   }
  // };

  const saveProject = async () => {
    if (!projectName) {
      Alert.alert('Please enter a project name');
      return;
    }
    try {
      const existingProjects = await AsyncStorage.getItem('moodBoard');
      let updatedProjects = existingProjects
        ? JSON.parse(existingProjects)
        : [];

      updatedProjects = [projectName, ...updatedProjects];

      console.log('updatedProjects', updatedProjects);

      await AsyncStorage.setItem('moodBoard', JSON.stringify(updatedProjects));
      setMoodBoardContext(updatedProjects);

      setIsOpenModal(false);
      setProjectName('');

      navigation.navigate('moodboard', {
        projectName: projectName,
      });
    } catch (error) {
      console.error('Failed to save project', error);
      Alert.alert('Error', 'Failed to save the project. Please try again.');
    }
  };

  // const deleteProject = async projectName => {
  //   try {
  //     const existingProjects = await AsyncStorage.getItem('moodBoard');
  //     let updatedProjects = existingProjects
  //       ? JSON.parse(existingProjects)
  //       : [];

  //     console.log('updatedProjects', updatedProjects);

  //     // Remove the selected project
  //     updatedProjects = updatedProjects.filter(
  //       project => project !== projectName,
  //     );

  //     // Update AsyncStorage
  //     await AsyncStorage.setItem('moodBoard', JSON.stringify(updatedProjects));

  //     // Update state
  //     setMoodBoardContext(updatedProjects);
  //     // Alert.alert('Success', 'Project deleted successfully');
  //   } catch (error) {
  //     console.error('Failed to delete project', error);
  //     Alert.alert('Error', 'Failed to delete the project. Please try again.');
  //   }
  // };

  const deleteProject = projectName => {
    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to delete the project "${projectName}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const existingProjects = await AsyncStorage.getItem('moodBoard');
              let updatedProjects = existingProjects
                ? JSON.parse(existingProjects)
                : [];

              // Remove the selected project
              updatedProjects = updatedProjects.filter(
                project => project !== projectName,
              );

              // Update AsyncStorage
              await AsyncStorage.setItem(
                'moodBoard',
                JSON.stringify(updatedProjects),
              );

              // Update state
              setMoodBoardContext(updatedProjects);

              Alert.alert(
                'Project deleted successfully'
              );
            } catch (error) {
              console.error('Failed to delete project', error);
              Alert.alert(
                'Error',
                'Failed to delete the project. Please try again.',
              );
            }
          },
        },
      ],
      {cancelable: true},
    );
  };

  console.log('moodBoardContext', moodBoardContext);

  const handleCreateAsyncValue = ({}) => {
    clearMoodBoardContext();
    Alert.alert('Project Deleted!');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent barStyle="dark-content" />
      <View
        style={{
          backgroundColor: 'white',
          elevation: 1,
          paddingHorizontal: 10,
          paddingVertical: 15,
        }}>
        <Text style={styles.title}>Mood Board</Text>
      </View>
      <Pressable
        // onPress={() =>
        //   navigation.navigate(
        //     'moodboard',
        //     //   {
        //     //   projectName: projectName,
        //     // }
        //   )
        // }
        onPress={() => setIsOpenModal(true)}
        style={{
          margin: 10,
          flexDirection: 'row',
          backgroundColor: 'white',
          padding: 5,
          borderRadius: 5,
        }}>
        <View style={{flex: 0.3, alignItems: 'center'}}>
          <Image
            source={require('../../assets/blueprint_6475483.png')}
            style={{width: 70, height: 70}}
          />
        </View>
        <View style={{flex: 0.8, justifyContent: 'center'}}>
          <Text
            style={{
              color: '#353535',
              fontSize: 14,
              fontFamily: 'Montserrat-SemiBold',
            }}>
            From scratch
          </Text>
          <Text
            style={{
              color: '#353535',
              fontSize: 13,
              fontFamily: 'Montserrat-Regular',
            }}>
            Use your creativity
          </Text>
        </View>
      </Pressable>
      {/* unccammand if need */}
      <View style={{padding: 10}}>
        <Text
          style={{
            color: '#353535',
            fontSize: 14,
            fontFamily: 'Montserrat-SemiBold',
            marginBottom: 10,
          }}>
          Saved Projects
        </Text>
        {moodBoardContext && moodBoardContext.length > 0 ? (
          <>
            {moodBoardContext.map((project, index) => (
              <TouchableOpacity
                key={index}
                style={{
                  marginBottom: 5,
                  backgroundColor: 'white',
                  padding: 10,
                  borderRadius: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
                onPress={() =>
                  navigation.navigate('moodboard', {projectName: project})
                }>
                <Text
                  style={{
                    color: '#353535',
                    fontSize: 14,
                    fontFamily: 'Montserrat-Medium',
                  }}>
                  {project}
                </Text>

                <TouchableOpacity onPress={() => deleteProject(project)}>
                  <AntDesign name="delete" size={20} color="maroon" />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </>
        ) : (
          <Text
            style={{
              color: '#a9a9a9',
              fontSize: 12,
              fontFamily: 'Montserrat-SemiBold',
              marginBottom: 10,
              textAlign: 'center',
            }}>
            No Saved Projects
          </Text>
        )}
      </View>

      {/* <TouchableOpacity
        onPress={handleCreateAsyncValue}
        style={[styles.btn, {backgroundColor: '#4d6bfe'}]}>
        <Text
          style={{
            color: 'white',
            fontSize: 14,
            fontFamily: 'Montserrat-SemiBold',
          }}>
          clear value
        </Text>
      </TouchableOpacity> */}
      <Modal visible={isOpenModal}>
        <View
          style={{
            width: '100%',
            backgroundColor: 'white',
            borderRadius: 5,
            paddingVertical: 10,
            paddingHorizontal: 20,
          }}>
          <View>
            <Text
              style={{
                color: 'black',
                fontSize: 15,
                fontFamily: 'Montserrat-SemiBold',
              }}>
              Create a New Project
            </Text>
          </View>
          <View style={{marginTop: 5}}>
            <TextInput
              style={{
                borderRadius: 10,
                padding: 10,
                color: 'black',
                fontFamily: 'Montserrat-Medium',
                paddingLeft: 16,
                borderColor: '#d7d7d7',
                borderWidth: 1,
                marginTop: 5,
                fontSize: 14,
              }}
              value={projectName}
              editable={true}
              onChangeText={text => setProjectName(text)}
            />
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              alignItems: 'center',
              marginTop: 10,
            }}>
            <TouchableOpacity
              style={[styles.btn, {backgroundColor: '#c9c9c9'}]}
              onPress={() => setIsOpenModal(false)}>
              <Text
                style={{
                  color: 'black',
                  fontSize: 14,
                  fontFamily: 'Montserrat-SemiBold',
                }}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={saveProject}
              style={[styles.btn, {backgroundColor: '#4d6bfe'}]}>
              <Text
                style={{
                  color: 'white',
                  fontSize: 14,
                  fontFamily: 'Montserrat-SemiBold',
                }}>
                Save
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    color: '#353535',
    fontSize: 17,
    fontFamily: 'Montserrat-SemiBold',
  },
  btn: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
    marginHorizontal: 5,
  },
});
