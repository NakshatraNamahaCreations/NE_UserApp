import {View, Text, StatusBar, useColorScheme} from 'react-native';
import React, {useState} from 'react';
import THEMECOLOR from './color';

const HeaderStatusBar = () => {
  const colorScheme = useColorScheme();
  return (
    <View>
      <StatusBar
        animated={true}
        backgroundColor="#740781"
        // backgroundColor={colorScheme === 'dark' ? 'white' : 'black'}
      />
    </View>
  );
};

export default HeaderStatusBar;
