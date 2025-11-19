
import {Decrypt_Key} from '../../env-var';
import crypto from 'react-native-quick-crypto';
import {Buffer} from 'buffer';

export const EncryptText = plainText => {
  try {
    // Use first 16 bytes for key and IV
    const keyBytes = Buffer.from(Decrypt_Key.slice(0, 16), 'utf8');
    const iv = Buffer.from(Decrypt_Key.slice(0, 16), 'utf8');

    // Create cipher
    const cipher = crypto.createCipheriv('aes-128-cbc', keyBytes, iv);
    cipher.setAutoPadding(true);

    // Encrypt
    let encrypted = cipher.update(plainText, 'utf8', 'base64');
    encrypted += cipher.final('base64');



    console.log('✅ Encrypted Data:', encrypted);
    return encrypted;
  } catch (error) {
    console.error('❌ Encryption error:', error.message);
    return null;
  }
};



// export const Encryptpluse = plainText => {
//   try {
//     const keyBytes = Buffer.from(Decrypt_Key.slice(0, 16), "utf8");
//     const iv = Buffer.from(Decrypt_Key.slice(0, 16), "utf8");

//     const cipher = crypto.createCipheriv("aes-128-cbc", keyBytes, iv);
//     cipher.setAutoPadding(true);

//     let encrypted = cipher.update(plainText, "utf8", "base64url");
//     encrypted += cipher.final("base64url");

//     console.log("Encrypted Data:", encrypted);
//     return encrypted;

//   } catch (error) {
//     console.error("Encryption error:", error.message);
//     return null;
//   }
// };





export const DecryptText = cipherText => {
  try {
    // Use first 16 bytes for key and IV
    const keyBytes = Buffer.from(Decrypt_Key.slice(0, 16), 'utf8');
    const iv = Buffer.from(Decrypt_Key.slice(0, 16), 'utf8');

    // Convert Base64 ciphertext to Buffer
    const encryptedBuffer = Buffer.from(cipherText, 'base64');

    // Create decipher
    const decipher = crypto.createDecipheriv('aes-128-cbc', keyBytes, iv);
    decipher.setAutoPadding(true);

    // Decrypt
    let decrypted = decipher.update(encryptedBuffer, undefined, 'utf8');
    decrypted += decipher.final('utf8');

    console.log('✅ Decrypted Data:', decrypted);
    return decrypted;
  } catch (error) {
    console.error('❌ Decryption error:', error.message);
    return null;
  }
};
