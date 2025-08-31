// import React from 'react';
// import {View, StyleSheet, Modal} from 'react-native';

// const CalendarModal = ({isVisible, onBackdropPress = null, children}) => {
//   return (
//     <Modal
//       visible={isVisible}
//       animationIn="zoomIn"
//       animationOut="zoomOut"
//       animationInTiming={500}
//       animationOutTiming={500}
//       backdropColor="black"
//       backdropOpacity={0.58}
//       // onBackdropPress={onClose} // Close on tapping outside
//       onBackdropPress={onBackdropPress ? onBackdropPress : undefined} // conditional closing
//       style={styles.modal} // Fullscreen Modal
//     >
//       <View style={styles.modalContent}>{children}</View>
//     </Modal>
//   );
// };

// const styles = StyleSheet.create({
//   modal: {
//     flex: 1,
//     margin: 0, // Removes default margin & makes it fullscreen
//   },
//   modalContent: {
//     flex: 1,
//     backgroundColor: 'transparent',
//     justifyContent: 'center',
//   },
// });

// export default CalendarModal; // Export the CalendarModal;
import React from 'react';
import {View, StyleSheet, Modal, TouchableWithoutFeedback} from 'react-native';

const CalendarModal = ({isVisible, onBackdropPress, children}) => {
  return (
    <Modal
      visible={isVisible} // ✅ native uses "visible"
      transparent={true} // ✅ required for backdrop effect
      animationType="fade" // ✅ native option: "none", "slide", or "fade"
      onRequestClose={onBackdropPress} // ✅ for Android back button
    >
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={onBackdropPress}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      {/* Modal Content */}
      <View style={styles.modalContent}>{children}</View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.58)', // semi-transparent backdrop
  },
  modalContent: {
    position: 'absolute',
    top: '25%',
    left: '5%',
    right: '5%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    elevation: 5, // shadow for Android
    shadowColor: '#000', // shadow for iOS
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
});

export default CalendarModal;
