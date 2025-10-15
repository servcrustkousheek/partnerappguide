import React, {useEffect, useRef} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Animated} from 'react-native';
import Svg, {Circle, Path} from 'react-native-svg';

const AnimatedModal = ({isOpen, title, message, onClose, type = 'info'}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const tickAnim = useRef(new Animated.Value(0)).current;
  const crossAnim1 = useRef(new Animated.Value(0)).current;
  const crossAnim2 = useRef(new Animated.Value(0)).current;

  const getColor = () => {
    switch (type) {
      case 'success':
        return '#2ecc71';
      case 'error':
        return '#e74c3c';
      case 'warning':
        return '#f39c12';
      default:
        return '#3498db';
    }
  };

  // Calculate path lengths for proper animation - increased values for better visibility
  const getTickPathLength = () => 35; // Increased from 28
  const getCrossPathLength = () => 28; // Increased from 22

  // Synchronized drawing and pulse animation for success tick

  const startTickDrawingAnimation = () => {
    // Reset both animations
    tickAnim.setValue(0);
    pulseAnim.setValue(1);

    // Start drawing animation and pulse simultaneously
    Animated.parallel([
      // Drawing animation - slower for better visibility
      Animated.timing(tickAnim, {
        toValue: 1,
        duration: 3000, // Increased from 1200
        useNativeDriver: false,
      }),
      // Pulse animation during drawing
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2, // Increased from 1.15
          duration: 1750,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      // After drawing completes, wait and repeat
      setTimeout(() => {
        if (isOpen && type === 'success') {
          startTickDrawingAnimation();
        }
      }, 300); // Increased pause duration
    });
  };

  // Synchronized drawing and pulse animation for error cross
  const startCrossDrawingAnimation = () => {
    // Reset all animations
    crossAnim1.setValue(0);
    crossAnim2.setValue(0);
    pulseAnim.setValue(1);

    // Start drawing both cross lines with pulse
    Animated.parallel([
      // Drawing animations for both cross lines
      Animated.sequence([
        Animated.timing(crossAnim1, {
          toValue: 1,
          duration: 2700, // Slightly increased
          useNativeDriver: false,
        }),
        Animated.timing(crossAnim2, {
          toValue: 1,
          duration: 700, // Slightly increased
          useNativeDriver: false,
        }),
      ]),
      // Pulse animation during drawing
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2, // Increased from 1.15
          duration: 1700,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      // After drawing completes, wait and repeat
      setTimeout(() => {
        if (isOpen && type === 'error') {
          startCrossDrawingAnimation();
        }
      }, 300); // Increased pause duration
    });
  };

  // Continuous pulse for info/warning (no drawing animation)
  const startContinuousPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  };

  useEffect(() => {
    if (isOpen) {
      // Scale modal animation
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 10,
        friction: 4,
      }).start();

      // Start appropriate animations based on type
      if (type === 'success') {
        startTickDrawingAnimation();
      } else if (type === 'error') {
        startCrossDrawingAnimation();
      } else {
        // For info/warning, just continuous pulse
        startContinuousPulse();
      }
    } else {
      // Reset all animations when modal closes
      scaleAnim.setValue(0);
      pulseAnim.setValue(1);
      tickAnim.setValue(0);
      crossAnim1.setValue(0);
      crossAnim2.setValue(0);
    }
  }, [isOpen, type]);

  if (!isOpen) return null;

  // Animation interpolations for drawing effect
  const tickOffset = tickAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [getTickPathLength(), 0],
  });

  const crossOffset1 = crossAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [getCrossPathLength(), 0],
  });

  const crossOffset2 = crossAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [getCrossPathLength(), 0],
  });

  const isSuccess = type === 'success';
  const isError = type === 'error';

  return (
    <View style={styles.overlay}>
      <Animated.View style={[styles.modal, {transform: [{scale: scaleAnim}]}]}>
        <Animated.View style={{transform: [{scale: pulseAnim}]}}>
          {/* Increased SVG dimensions and adjusted viewBox to prevent clipping */}
          <Svg height="120" width="120" viewBox="-2 -2 56 56">
            {/* Circle border with proper positioning */}
            <Circle
              cx="26"
              cy="26"
              r="24" // Reduced radius to prevent clipping
              stroke={getColor()}
              strokeWidth="3" // Reduced stroke width
              fill="none"
            />

            {/* Success tick mark with drawing animation */}
            {isSuccess && (
              <Path
                d="M14 27 L22 35 L38 18"
                stroke={getColor()}
                strokeWidth="4" // Increased for better visibility
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={getTickPathLength()}
                strokeDashoffset={tickOffset}
              />
            )}

            {/* Error cross marks with drawing animation */}
            {isError && (
              <>
                <Path
                  d="M18 18 L34 34"
                  stroke={getColor()}
                  strokeWidth="4" // Increased for better visibility
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={getCrossPathLength()}
                  strokeDashoffset={crossOffset1}
                />
                <Path
                  d="M34 18 L18 34"
                  stroke={getColor()}
                  strokeWidth="4" // Increased for better visibility
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={getCrossPathLength()}
                  strokeDashoffset={crossOffset2}
                />
              </>
            )}
          </Svg>
        </Animated.View>

        <Text style={[styles.title, {color: getColor()}]}>{title}</Text>
        <Text style={styles.message}>
          {message?.message || message || 'Something went wrong'}
        </Text>

        <TouchableOpacity
          style={[styles.button, {backgroundColor: getColor()}]}
          onPress={onClose}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

export default AnimatedModal;

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  modal: {
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 12,
    width: '95%',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
    marginTop: 15,
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    color: '#333',
    marginBottom: 20,
    lineHeight: 24,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
