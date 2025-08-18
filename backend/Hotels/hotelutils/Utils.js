require('dotenv').config();
const crypto = require('crypto');

const SECRET_KEY = process.env.SECRET_KEY || 'urbane_travels_secret_32_bytes_2025'; // Must be 32 bytes for AES-256
const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16; // Initialization vector length for CBC mode

// Ensure secret key is 32 bytes
const key = Buffer.from(SECRET_KEY.padEnd(32, '\0').slice(0, 32));

// Encrypt password
function encryptPassword(plainPassword) {
  if (!plainPassword) throw new Error('Password is required');

  try {
    // Generate random initialization vector
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    // Encrypt the password
    let encrypted = cipher.update(plainPassword, 'utf8', 'base64');
    encrypted += cipher.final('base64');
    
    // Combine IV and encrypted data (IV is needed for decryption)
    return `${iv.toString('base64')}:${encrypted}`;
  } catch (error) {
    throw new Error('Encryption failed: ' + error.message);
  }
}

// Decrypt password
function decryptPassword(encryptedPassword) {
  if (!encryptedPassword) throw new Error('Encrypted password is required');

  try {
    // Split IV and encrypted data
    const [ivBase64, encrypted] = encryptedPassword.split(':');
    if (!ivBase64 || !encrypted) throw new Error('Invalid encrypted password format');

    // Decode IV
    const iv = Buffer.from(ivBase64, 'base64');
    if (iv.length !== IV_LENGTH) throw new Error('Invalid IV length');

    // Decrypt
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    let decrypted = decipher.update(encrypted, 'base64', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (error) {
    throw new Error('Decryption failed: ' + error.message);
  }
}

module.exports = { encryptPassword, decryptPassword };