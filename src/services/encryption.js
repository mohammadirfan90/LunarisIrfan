import { ENCRYPTION } from '../utils/constants';

/**
 * Generate a random salt for key derivation
 * @returns {Uint8Array} Random salt
 */
export const generateSalt = () => {
    return crypto.getRandomValues(new Uint8Array(ENCRYPTION.SALT_LENGTH));
};

/**
 * Generate a random IV for encryption
 * @returns {Uint8Array} Random IV
 */
export const generateIV = () => {
    return crypto.getRandomValues(new Uint8Array(ENCRYPTION.IV_LENGTH));
};

/**
 * Derive encryption key from passphrase using PBKDF2
 * @param {string} passphrase - User passphrase
 * @param {Uint8Array} salt - Salt for key derivation
 * @returns {Promise<CryptoKey>} Derived key
 */
export const deriveKey = async (passphrase, salt) => {
    const encoder = new TextEncoder();
    const passphraseKey = await crypto.subtle.importKey(
        'raw',
        encoder.encode(passphrase),
        { name: 'PBKDF2' },
        false,
        ['deriveBits', 'deriveKey']
    );

    return crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt: salt,
            iterations: ENCRYPTION.ITERATIONS,
            hash: 'SHA-256'
        },
        passphraseKey,
        { name: ENCRYPTION.ALGORITHM, length: ENCRYPTION.KEY_LENGTH },
        false,
        ['encrypt', 'decrypt']
    );
};

/**
 * Encrypt data using AES-GCM
 * @param {any} data - Data to encrypt (will be JSON stringified)
 * @param {CryptoKey} key - Encryption key
 * @returns {Promise<{ iv: string, data: string }>} Encrypted data with IV
 */
export const encrypt = async (data, key) => {
    const encoder = new TextEncoder();
    const iv = generateIV();
    const jsonString = JSON.stringify(data);

    const encryptedBuffer = await crypto.subtle.encrypt(
        { name: ENCRYPTION.ALGORITHM, iv: iv },
        key,
        encoder.encode(jsonString)
    );

    return {
        iv: arrayBufferToBase64(iv),
        data: arrayBufferToBase64(encryptedBuffer)
    };
};

/**
 * Decrypt data using AES-GCM
 * @param {{ iv: string, data: string }} encryptedData - Encrypted data with IV
 * @param {CryptoKey} key - Decryption key
 * @returns {Promise<any>} Decrypted data
 */
export const decrypt = async (encryptedData, key) => {
    const decoder = new TextDecoder();
    const iv = base64ToArrayBuffer(encryptedData.iv);
    const data = base64ToArrayBuffer(encryptedData.data);

    const decryptedBuffer = await crypto.subtle.decrypt(
        { name: ENCRYPTION.ALGORITHM, iv: iv },
        key,
        data
    );

    const jsonString = decoder.decode(decryptedBuffer);
    return JSON.parse(jsonString);
};

/**
 * Convert ArrayBuffer to Base64 string
 * @param {ArrayBuffer|Uint8Array} buffer - Buffer to convert
 * @returns {string} Base64 string
 */
export const arrayBufferToBase64 = (buffer) => {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
};

/**
 * Convert Base64 string to ArrayBuffer
 * @param {string} base64 - Base64 string
 * @returns {Uint8Array} Array buffer
 */
export const base64ToArrayBuffer = (base64) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
};

/**
 * Hash a passphrase for verification (not for encryption)
 * @param {string} passphrase - Passphrase to hash
 * @param {Uint8Array} salt - Salt
 * @returns {Promise<string>} Hash as hex string
 */
export const hashPassphrase = async (passphrase, salt) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(passphrase + arrayBufferToBase64(salt));
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = new Uint8Array(hashBuffer);
    return Array.from(hashArray).map(b => b.toString(16).padStart(2, '0')).join('');
};

/**
 * Verify passphrase against stored hash
 * @param {string} passphrase - Passphrase to verify
 * @param {Uint8Array} salt - Salt
 * @param {string} storedHash - Stored hash to compare
 * @returns {Promise<boolean>} Whether passphrase matches
 */
export const verifyPassphrase = async (passphrase, salt, storedHash) => {
    const hash = await hashPassphrase(passphrase, salt);
    return hash === storedHash;
};
