import React from 'react';
import {View, Image, StyleSheet} from 'react-native';
import {State} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

const DraggableItem = ({image}) => {
  const translateX = useSharedValue(100);
  const translateY = useSharedValue(100);

  const onGestureEvent = Animated.event(
    [{nativeEvent: {translationX: translateX, translationY: translateY}}],
    {useNativeDriver: false},
  );

  const onHandlerStateChange = event => {
    if (event.nativeEvent.state === State.END) {
      translateX.value = withSpring(translateX.value);
      translateY.value = withSpring(translateY.value);
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{translateX: translateX.value}, {translateY: translateY.value}],
  }));

  return (
    <PanGestureHandler
      onGestureEvent={onGestureEvent}
      onHandlerStateChange={onHandlerStateChange}>
      <Animated.View style={[styles.draggable, animatedStyle]}>
        <Image source={image} style={styles.image} />
      </Animated.View>
    </PanGestureHandler>
  );
};

const styles = StyleSheet.create({
  draggable: {
    position: 'absolute',
  },
  image: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
  },
});

export default DraggableItem;
