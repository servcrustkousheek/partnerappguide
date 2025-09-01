// AnimatedBox.js
import React, {useEffect, useRef} from 'react';
import {Animated, View} from 'react-native';

const AnimatedBox = ({
  children,
  visible = true,
  animation = 'slide',
  slideFrom = 'left',
  duration = 500,
  delay = 0,
  style,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: visible ? 1 : 0,
      duration,
      delay,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  // useEffect(() => {
  //   if (!mountedRef.current) {
  //     mountedRef.current = true;
  //     // Start from 0 only on first mount for entrance animation
  //     animatedValue.setValue(0);
  //   }

  //   Animated.timing(animatedValue, {
  //     toValue: visible ? 1 : 0,
  //     duration,
  //     delay,
  //     useNativeDriver: true,
  //   }).start();
  // }, [visible, animatedValue, duration, delay]);

  let animStyle = {};

  if (animation === 'slide') {
    let translateX = 0;
    let translateY = 0;
    if (slideFrom === 'left')
      translateX = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [-200, 0],
      });
    if (slideFrom === 'right')
      translateX = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [200, 0],
      });
    if (slideFrom === 'top')
      translateY = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [-200, 0],
      });
    if (slideFrom === 'bottom')
      translateY = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [200, 0],
      });
    animStyle = {transform: [{translateX}, {translateY}]};
  }

  if (animation === 'flip') {
    animStyle = {
      transform: [
        {
          rotateY: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: ['90deg', '0deg'],
          }),
        },
      ],
    };
  }

  if (animation === 'fade') {
    animStyle = {opacity: animatedValue};
  }

  // ✅ Hide completely until visible
  const containerStyle = {
    opacity: animatedValue, // fades in/out
    transform: animStyle.transform || [],
  };

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: animatedValue, // ensures hidden before anim
        },
        containerStyle,
      ]}>
      {children}
    </Animated.View>
  );
};

export default AnimatedBox;
