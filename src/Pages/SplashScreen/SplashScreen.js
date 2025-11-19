import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Platform,
  Animated,
  Dimensions,
} from 'react-native';
import React, {useEffect, useRef} from 'react';
import LinearGradient from 'react-native-linear-gradient';
import {BRANDCOLOR, COLORS} from '../../Utils/Colors';
import SpInAppUpdates, {IAUUpdateKind} from 'sp-react-native-in-app-updates';
import DeviceInfo from 'react-native-device-info';
import {SvgUri} from 'react-native-svg';

const {height: SCREEN_HEIGHT, width: SCREEN_WIDTH} = Dimensions.get('window');

const SplashScreen = ({onAnimationComplete}) => {
  const appVersion = DeviceInfo.getVersion();

  // Animation values for initial icon + text
  const iconPosition = useRef(new Animated.Value(-SCREEN_HEIGHT)).current;
  const iconScale = useRef(new Animated.Value(1.2)).current;
  const iconOpacity = useRef(new Animated.Value(0)).current;
  
  // Icon horizontal movement (moves LEFT to center the full logo)
  const iconHorizontalOffset = useRef(new Animated.Value(0)).current;
  
  const textOpacity = useRef(new Animated.Value(0)).current;
  const letter1 = useRef(new Animated.Value(0)).current;
  const letter2 = useRef(new Animated.Value(0)).current;
  const letter3 = useRef(new Animated.Value(0)).current;
  const letter4 = useRef(new Animated.Value(0)).current;
  const letter5 = useRef(new Animated.Value(0)).current;
  const letter6 = useRef(new Animated.Value(0)).current;
  const letter7 = useRef(new Animated.Value(0)).current;
  const letter8 = useRef(new Animated.Value(0)).current;
  const letter9 = useRef(new Animated.Value(0)).current;
  
  // Animation for final logo (icon + text combined)
  const finalLogoOpacity = useRef(new Animated.Value(0)).current;
  const finalLogoScale = useRef(new Animated.Value(0.8)).current;
  
  // Background gradient animation
  const backgroundColorAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    startAnimation();
  }, []);

  if (Platform.OS === 'android') {
    useEffect(() => {
      const inAppUpdates = new SpInAppUpdates(false);
      inAppUpdates
        .checkNeedsUpdate({curVersion: appVersion})
        .then(result => {
          if (result.shouldUpdate) {
            inAppUpdates.startUpdate({updateType: IAUUpdateKind.IMMEDIATE});
          }
        })
        .catch(error => console.log('Error', error));
    }, [appVersion]);
  }

  const startAnimation = () => {
    Animated.sequence([
      // ═══════════════════════════════════════════
      // PHASE 1: Icon drops slowly from top (CENTERED)
      // ═══════════════════════════════════════════
      Animated.parallel([
        Animated.timing(iconPosition, {
          toValue: 0,
          duration: 1200, // Slow drop - increase this value to drop even slower
          useNativeDriver: true,
        }),
        Animated.timing(iconOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      
     Animated.delay(500),
      
      // ═══════════════════════════════════════════
      // PHASE 2: Icon scales down (STAYS CENTERED)
      // ═══════════════════════════════════════════
      Animated.spring(iconScale, {
        toValue: 0.7,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      
      Animated.delay(500),
      
      // ═══════════════════════════════════════════
      // PHASE 3: Icon moves LEFT + Text appears letter by letter
      // Icon moves left so the combined icon+text is centered
      // ═══════════════════════════════════════════
      Animated.parallel([
        // Move icon left to center the icon+text group
        Animated.timing(iconHorizontalOffset, {
          toValue: -130, // Adjust this value based on final centered position
          duration: 400,
          useNativeDriver: true,
        }),
        
        // Text appears
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        
        // Letters appear one by one
        Animated.stagger(60, [
          Animated.timing(letter1, {toValue: 1, duration: 120, useNativeDriver: true}),
          Animated.timing(letter2, {toValue: 1, duration: 120, useNativeDriver: true}),
          Animated.timing(letter3, {toValue: 1, duration: 120, useNativeDriver: true}),
          Animated.timing(letter4, {toValue: 1, duration: 120, useNativeDriver: true}),
          Animated.timing(letter5, {toValue: 1, duration: 120, useNativeDriver: true}),
          Animated.timing(letter6, {toValue: 1, duration: 120, useNativeDriver: true}),
          Animated.timing(letter7, {toValue: 1, duration: 120, useNativeDriver: true}),
          Animated.timing(letter8, {toValue: 1, duration: 120, useNativeDriver: true}),
          Animated.timing(letter9, {toValue: 1, duration: 120, useNativeDriver: true}),
        ]),
      ]),
      
      Animated.delay(400),
      
      // ═══════════════════════════════════════════
      // PHASE 4: Background changes to gradient + Switch to final logo
      // ═══════════════════════════════════════════
      Animated.parallel([
        // Background gradient fades in
        Animated.timing(backgroundColorAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: false,
        }),
        
        // Fade out icon + text
        Animated.timing(iconOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(textOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        
        // Fade in final logo
        Animated.sequence([
          Animated.delay(200),
          Animated.parallel([
            Animated.timing(finalLogoOpacity, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.spring(finalLogoScale, {
              toValue: 1,
              tension: 60,
              friction: 8,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ]),
      
      Animated.delay(1000),
    ]).start(() => {
      if (onAnimationComplete) {
        onAnimationComplete();
      }
    });
  };

  const letters = ['S', 'e', 'r', 'v', 'C', 'r', 'u', 's', 't'];
  const letterAnimations = [letter1, letter2, letter3, letter4, letter5, letter6, letter7, letter8, letter9];

  return (
    <>
      <StatusBar backgroundColor="#1D5E55" barStyle="light-content" />
      <Animated.View
        style={[
          styles.container,
          {backgroundColor: '#FFFFFF'},
        ]}>
        {/* Gradient overlay that fades in during phase 4 */}
        <Animated.View
          style={[
            styles.gradientOverlay,
            {
              opacity: backgroundColorAnim,
            },
          ]}>
          <LinearGradient
            colors={['#1D5E5580','#1D5E5500', '#1D5E55']}
            locations={[0, 0.5, 1]}
            start={{x: 0, y: 0}}
            end={{x: 0, y: 1}}
            style={styles.gradient}
          />
        </Animated.View>
        <View style={styles.content}>
          {/* Phase 1-3: Icon (centered, drops, scales, moves left) */}
          <Animated.View
            style={[
              styles.iconAbsolute,
              {
                opacity: iconOpacity,
                transform: [
                  {translateY: iconPosition},
                  {scale: iconScale},
                  {translateX: iconHorizontalOffset}, // Moves left when text appears
                ],
              },
            ]}>
            <SvgUri
              uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P%20V2/LOGO.svg"
              width={70}
              height={70}
              onError={(error) => console.error('Icon load error:', error)}
              onLoad={() => console.log('Icon loaded successfully')}
            />
          </Animated.View>

          {/* Text appears next to icon and moves together */}
          <Animated.View
            style={[
              styles.textContainerAbsolute,
              {
                opacity: textOpacity,
                transform: [
                  {translateX: iconHorizontalOffset}, // Moves LEFT with icon to keep group centered
                ],
              },
            ]}>
            {letters.map((letter, index) => (
              <Animated.Text
                key={index}
                style={[
                  styles.letter,
                  {
                    opacity: letterAnimations[index],
                    transform: [
                      {
                        translateY: letterAnimations[index].interpolate({
                          inputRange: [0, 1],
                          outputRange: [15, 0],
                        }),
                      },
                    ],
                  },
                ]}>
                {letter}
              </Animated.Text>
            ))}
          </Animated.View>

          {/* Phase 4: Final Logo (Icon + Name combined) */}
          <Animated.View
            style={[
              styles.finalLogoWrapper,
              {
                opacity: finalLogoOpacity,
                transform: [{scale: finalLogoScale}],
              },
            ]}>
            <SvgUri
              uri="https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P%20V2/LOGONAME.svg"
              width={240}
              height={70}
              onError={(error) => console.error('Final logo load error:', error)}
              onLoad={() => console.log('Final logo loaded successfully')}
            />
          </Animated.View>
        </View>
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  iconAbsolute: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    left: SCREEN_WIDTH / 2 - 40, // Center the 80px icon (80/2 = 40)
    top: SCREEN_HEIGHT / 2 - 50,
  },
  textContainerAbsolute: {
    position: 'absolute',
    flexDirection: 'row',
    left: SCREEN_WIDTH / 2 + 48, // Positioned to the right of icon's right edge
    top: SCREEN_HEIGHT / 2 - 30, // Align with icon vertical center
    alignItems: 'center',
     marginLeft: 20,
  },
  letter: {
   fontFamily: 'eurostarblackextended',
  fontSize: 30,
    color: '#1a1a1a',
    letterSpacing: 1,
  },
  finalLogoWrapper: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default SplashScreen;