const crypto = require('crypto');

const algorithm = 'aes-256-cbc';
const IV_LENGTH = 16;

// Validate AUTH_ENCRYPTION_KEY
const AUTH_ENCRYPTION_KEY = process.env.AUTH_ENCRYPTION_KEY || '12345678901234567890123456789012';
if (!process.env.AUTH_ENCRYPTION_KEY) {
  console.warn('AUTH_ENCRYPTION_KEY not set in .env, using fallback key (insecure for production)');
}
const keyBuffer = Buffer.from(AUTH_ENCRYPTION_KEY);
if (keyBuffer.length !== 32) {
  throw new Error(`AUTH_ENCRYPTION_KEY must be exactly 32 bytes long for AES-256-CBC, got ${keyBuffer.length} bytes`);
}

function encryptPassword(password) {
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(algorithm, keyBuffer, iv);
    let encrypted = cipher.update(password, 'utf8');
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    console.log(`Password encryption successful: IV=${iv.toString('hex')}, encrypted length=${encrypted.length}`);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
  } catch (error) {
    console.error('Password encryption error:', error.message);
    throw new Error('Failed to encrypt password');
  }
}

function decryptPassword(encryptedPassword) {
  try {
    const [iv, encryptedText] = encryptedPassword.split(':').map(part => Buffer.from(part, 'hex'));
    const decipher = crypto.createDecipheriv(algorithm, keyBuffer, iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    console.log(`Password decryption successful: decrypted length=${decrypted.length}`);
    return decrypted.toString('utf8');
  } catch (error) {
    console.error('Password decryption error:', error.message);
    throw new Error('Failed to decrypt password');
  }
}

module.exports = { encryptPassword, decryptPassword };