import React, {useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  StyleSheet,
} from 'react-native';
import {Modal, Checkbox} from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import THEMECOLOR from '../../utilities/color';
import ConfettiCannon from 'react-native-confetti-cannon';
import AntDesign from 'react-native-vector-icons/AntDesign';

const deviceWidth = Dimensions.get('window').width;

const AddTechniciansModal = ({
  modalVisible,
  setModalVisible,
  product,
  filterCategoryTechnicians,
  handleCheckboxChange,
  handleButtonPress,
  isTechInCart,
  buttonText,
  inCart,
}) => {
  const confettiRef = useRef(null);

  const handlePressWithConfetti = () => {
    handleButtonPress(); // Call the main function
    confettiRef.current.start(); // Trigger confetti animation
  };

  function repeatArray(arr, times) {
    let result = [];
    for (let i = 0; i < times; i++) {
      result = result.concat(arr);
    }
    return result;
  }
  const repeatElements = repeatArray(filterCategoryTechnicians, 3);
  return (
    <Modal
      visible={modalVisible}
      onDismiss={() => setModalVisible(false)}
      contentContainerStyle={styles.modalContainer} // Custom style for bottom sheet
    >
      <View style={styles.modalContent}>
        {/* <View style={{flexDirection: 'row', justifyContent: 'flex-end'}}>
          <TouchableOpacity onPress={() => setModalVisible(false)}>
            <Ionicons name="close-circle" color={'black'} size={25} />
          </TouchableOpacity>
        </View> */}
        <Text
          style={{
            fontSize: 15,
            color: 'black',
            fontFamily: 'Montserrat-Bold',
          }}>
          Add Services
        </Text>
        <View
          style={{
            borderBottomColor: '#cdcdcd',
            borderBottomWidth: 1,
            marginVertical: 10,
          }}></View>
        <ScrollView>
          <Text
            style={{
              fontSize: 14,
              color: '#2e2e2e',
              fontFamily: 'Montserrat-Bold',
              // marginBottom: ,
            }}>
            {product.product_category}
          </Text>
          <View style={{padding: 10, marginBottom: 50}}>
            {filterCategoryTechnicians?.length > 0 ? (
              <>
                {filterCategoryTechnicians?.map((ele, index) => (
                  <View
                    key={index}
                    style={{
                      flexDirection: 'row',
                      flex: 1,
                      marginVertical: 3,
                      alignItems: 'center',
                    }}>
                    <View style={{flex: 0.6}}>
                      <Text
                        style={{
                          fontSize: 13,
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                        }}>
                        {ele.service_name}
                      </Text>
                    </View>
                    <View style={{flex: 0.3}}>
                      <Text
                        style={{
                          fontSize: 13,
                          color: 'black',
                          fontFamily: 'Montserrat-Medium',
                        }}>
                        <MaterialIcons
                          name="currency-rupee"
                          color="black"
                          size={10}
                        />{' '}
                        {ele.price} / Day
                      </Text>
                    </View>
                    <View style={{flex: 0.1}}>
                      <Checkbox
                        status={isTechInCart(ele._id) ? 'checked' : 'unchecked'}
                        onPress={() => handleCheckboxChange(ele)}
                      />
                    </View>
                  </View>
                ))}
              </>
            ) : null}
          </View>
        </ScrollView>
      </View>
      <View
        style={{
          flexDirection: 'row',
          position: 'absolute',
          bottom: 10,
          width: '100%',
          backgroundColor: 'white',
          borderTopColor: '#efefef',
          borderTopWidth: 1,
        }}
        pointerEvents="box-none">
        <TouchableOpacity
          style={[
            styles.controlButton,
            {backgroundColor: THEMECOLOR.helperTextGray},
          ]}
          onPress={() => setModalVisible(false)}>
          <Text style={styles.buttonText}>BACK</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.controlButton,
            {backgroundColor: THEMECOLOR.mainColor},
          ]}
          onPress={handleButtonPress}>
          {inCart && (
            <AntDesign
              name="shoppingcart"
              size={15}
              color="white"
              style={{marginHorizontal: 3}}
            />
          )}
          <Text style={styles.buttonText}> {buttonText}</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    // justifyContent: 'flex-end',
    margin: 0,
    width: '100%',
    // backgroundColor: 'white',
  },
  modalContent: {
    backgroundColor: 'white',
    // borderTopLeftRadius: 20,
    // borderTopRightRadius: 20,
    padding: 15,
    // marginBottom: 20,
    height: '100%',
    // maxHeight: Dimensions.get('window').height * 0.9,
  },
  buttonText: {
    fontSize: 13,
    color: 'white',
    fontFamily: 'Montserrat-Bold',
    textAlign: 'center',
  },
  controlButton: {
    margin: 10,
    padding: 10,
    flex: 0.5,
    flexDirection: 'row',
    justifyContent: 'center',
    width: '30%',
    // backgroundColor: THEMECOLOR.mainColor,
    borderRadius: 10,
    // shadowColor: '#000',
    // shadowOffset: {width: 0, height: 2},
    // shadowOpacity: 0.9,
    // shadowRadius: 2,
  },
});

export default AddTechniciansModal;
