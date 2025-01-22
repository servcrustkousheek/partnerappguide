const  UuidV4=() =>{
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0; // Random value between 0 and 15
      const v = c === 'x' ? r : (r & 0x3) | 0x8; // Ensure 'y' is 8, 9, A, or B
      return v.toString(16); // Convert to hexadecimal
    });
  }
  export default UuidV4;