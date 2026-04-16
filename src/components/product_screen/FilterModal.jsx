import React from 'react';
import {Modal, TouchableOpacity, View, Text, ScrollView} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';

const FilterModal = ({visible, onClose, onApplyFilters, onClearFilters}) => {
  return (
    <Modal
      visible={visible}
      style={{margin: 0, position: 'absolute', bottom: 0, width: '100%'}}>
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
            <View>
              <Text
                style={{
                  color: 'black',
                  fontSize: 15,
                  marginTop: 10,
                  fontFamily: 'Montserrat-SemiBold',
                }}>
                Filter
              </Text>
              {/* Add your filter options here */}
            </View>
            <View style={{borderColor: '#e9e9e9', borderWidth: 0.8}}></View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'flex-end',
                padding: 10,
              }}>
              <TouchableOpacity
                onPress={onClearFilters}
                style={{
                  backgroundColor: '#9a9a9a',
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 5,
                  marginRight: 10,
                }}>
                <Text
                  style={{
                    color: 'white',
                    fontSize: 15,
                    fontFamily: 'Montserrat-Medium',
                  }}>
                  Clear
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={onApplyFilters}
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
        </ScrollView>
      </View>
    </Modal>
  );
};

export default FilterModal;
