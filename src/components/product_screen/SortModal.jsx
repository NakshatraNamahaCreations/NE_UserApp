import React from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  ScrollView,
  Dimensions,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import THEMECOLOR from '../../utilities/color';
import {Modal} from 'react-native-paper';

const {height} = Dimensions.get('window');

const SortModal = ({
  visible,
  onClose,
  onSortOptionSelect,
  tempChecked,
  onApplySort,
}) => {
  // console.log('height', height);
  return (
    <Modal
      visible={visible}
      style={{
        margin: 0,
        position: 'absolute',
        // bottom: 100,
        top: height - 570,
        width: '100%',
        // height: '50%',
        // backgroundColor: 'transparent',
        // flex: 1,
        // justifyContent: 'center',
        // alignItems: 'center',
      }}>
      <TouchableOpacity
        style={{
          position: 'relative',
          top: -20,
        }}
        onPress={onClose}>
        <AntDesign
          name="closecircle"
          size={35}
          color="white"
          style={{textAlign: 'center'}}
        />
      </TouchableOpacity>
      <View
        style={{
          backgroundColor: '#f7f6fd',
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          paddingLeft: 12,
          paddingRight: 12,
          paddingTop: 15,
        }}>
        <ScrollView>
          <View
            style={{
              marginBottom: 10,
              borderRadius: 10,
              padding: 6,
            }}>
            <View style={{width: '100%'}}>
              <TouchableOpacity
                style={{position: 'absolute', bottom: 10, left: 10}}>
                <Ionicons name="heart-outline" size={27} color="#e91e63" />
              </TouchableOpacity>
            </View>
            <View>
              <Text
                style={{
                  color: 'black',
                  fontSize: 15,
                  marginTop: 10,
                  fontFamily: 'Montserrat-SemiBold',
                }}>
                Sort
              </Text>
              <View style={{padding: 10}}>
                {[
                  'default',
                  'new',
                  'low',
                  'high',
                  'ratingLow',
                  'ratingHigh',
                ].map(sortOption => (
                  <TouchableOpacity
                    key={sortOption}
                    onPress={() => onSortOptionSelect(sortOption)}
                    style={{
                      paddingVertical: 10,
                    }}>
                    <Text
                      style={{
                        color:
                          tempChecked === sortOption
                            ? THEMECOLOR.mainColor
                            : 'black',
                        fontSize: 14,
                        fontFamily: 'Montserrat-Medium',
                      }}>
                      {sortOption === 'default'
                        ? 'Default'
                        : sortOption === 'new'
                        ? 'Newest'
                        : sortOption === 'low'
                        ? 'Price: Low to High'
                        : sortOption === 'high'
                        ? 'Price: High to Low'
                        : sortOption === 'ratingLow'
                        ? 'Rating: Low to High'
                        : 'Rating: High to Low'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={{borderColor: '#e9e9e9', borderWidth: 0.8}}></View>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'flex-end',
                  padding: 10,
                }}>
                <TouchableOpacity
                  onPress={onApplySort}
                  style={{
                    backgroundColor: '#21005d',
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 5,
                  }}>
                  <Text
                    style={{
                      color: 'white',
                      fontSize: 15,
                      fontFamily: 'Montserrat-Medium',
                    }}>
                    Apply
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

export default SortModal;
