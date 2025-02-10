import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Pressable,
  Image,
} from 'react-native';

import {useNavigation} from '@react-navigation/native';
const VehicleBottomSheet = ({
  setOpenModal,
  children,
  title,
  edit,
  navigationPage,
  close,
}) => {
  const slide = React.useRef(new Animated.Value(600)).current;
  const navigation = useNavigation();

  const slideUp = () => {
    Animated.timing(slide, {
      toValue: 0,
      duration: 800,
      useNativeDriver: true,
    }).start();
  };

  const slideDown = () => {
    Animated.timing(slide, {
      toValue: 600,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };

  React.useEffect(() => {
    slideUp();
  }, []);

  const closeModal = () => {
    slideDown();

    setTimeout(() => {
      setOpenModal(false);
    }, 800);
  };

  return (
    <Pressable onPress={closeModal} style={styles.backdrop}>
      <Pressable>
        <Animated.View
          style={[styles.bottomSheet, {transform: [{translateY: slide}]}]}>
          {/* -------------------------------------------added code---------------------------- */}
          {/* close button code  */}
          {close && (
            <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
              <View style={styles.closeIconWrapper}>
                <Text style={styles.closeIcon}>X</Text>
                {/* <Image
                  source={{ uri: 'close' }}
                  style={styles.icon}
                  resizeMode="contain"
                /> */}
              </View>
            </TouchableOpacity>
          )}
          {/* Header UI */}
          <View style={styles.container}>
            <Text style={styles.titletext}>{title}</Text>
            <View style={styles.iconRow}>
              {edit && (
                <TouchableOpacity
                  onPress={() => navigation.navigate(navigationPage)}>
                  <Image
                    source={{uri: 'edit'}}
                    style={styles.icon}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>
          {/* <View
            style={{ borderWidth: 0.3, marginTop: 8, borderColor: '#000000' }}
          /> */}

          {children}
        </Animated.View>
      </Pressable>
    </Pressable>
  );
};

export default VehicleBottomSheet;

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    flex: 1,
    top: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    width: '100%',
    maxHeight: '93%',
    backgroundColor: 'white',

    borderTopWidth: 1,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconRow: {
    flexDirection: 'row',
    gap: 25,
  },
  titletext: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 20,
    marginVertical: 10,
    paddingHorizontal: 15,
  },
  textRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 5,
  },
  text: {
    fontSize: 25,
    color: 'black',
    fontWeight: 'bold',
  },
  underline: {
    marginTop: 5,
    height: 1,
    backgroundColor: 'gray',
    width: '100%',
  },

  button: {
    position: 'absolute',
    bottom: 170,
    right: 250,
    left: 10,
    paddingHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 50,
    backgroundColor: 'skyblue',
  },
  button1: {
    position: 'absolute',
    bottom: 170,
    left: 250,
    right: 10,
    paddingHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 50,
  },

  // -------------------------------------------added code----------------------------
  icon: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignContent: 'center',
    backgroundColor: 'white',
  },
  closeButton: {
    position: 'absolute',
    top: -25,
    left: '50%',
    transform: [{translateX: -15}],
    zIndex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeIconWrapper: {
    width: 50,
    height: 50,
    backgroundColor: 'white',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    // borderWidth: 1,
    borderColor: '#ccc',
    // elevation: 3,
    backgroundColor: 'black',
  },
  closeIcon: {
    fontSize: 25,
    fontWeight: 'bold',
    color: 'white',
  },
  // vehicleDetailsForm: {
});
