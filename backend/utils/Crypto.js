const crypto = require('crypto');

const algorithm = 'aes-256-cbc';

// Validate ENCRYPTION_KEY
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || '7b9a3c4e1f2d6b8a0c9e5f7d3b1a2c4e8f0d6b9a3c2e7f1a5d4b8c0e9a2f6b3';
if (!process.env.ENCRYPTION_KEY) {
  console.warn('ENCRYPTION_KEY not set in .env, using fallback key (insecure for production)');
}
const keyBuffer = Buffer.from(ENCRYPTION_KEY, 'hex');
if (keyBuffer.length !== 32) {
  throw new Error(`ENCRYPTION_KEY must be a 64-character hex string (32 bytes) for AES-256-CBC, got ${ENCRYPTION_KEY.length} characters`);
}

const encrypt = (data) => {
  try {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, keyBuffer, iv);
    const encryptedData = Buffer.concat([cipher.update(data), cipher.final()]);
    console.log(`Encryption successful: IV=${iv.toString('hex')}, encryptedData length=${encryptedData.length}`);
    return { encryptedData, iv };
  } catch (error) {
    console.error('Encryption failed:', error);
    throw new Error(`Encryption error: ${error.message}`);
  }
};

const decrypt = (encryptedData, iv) => {
  try {
    const decipher = crypto.createDecipheriv(algorithm, keyBuffer, Buffer.from(iv, 'hex'));
    const decryptedData = Buffer.concat([decipher.update(encryptedData), decipher.final()]);
    console.log(`Decryption successful: decryptedData length=${decryptedData.length}`);
    return decryptedData;
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error(`Decryption error: ${error.message}`);
  }
};

module.exports = { encrypt, decrypt };