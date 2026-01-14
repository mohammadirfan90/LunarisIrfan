import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
    generateSalt,
    deriveKey,
    hashPassphrase,
    verifyPassphrase,
    encrypt,
    decrypt
} from '../services/encryption';
import {
    isAppSetup,
    storeEncryptionData,
    getEncryptionData
} from '../services/db';
import { SESSION_TIMEOUT } from '../utils/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [isSetup, setIsSetup] = useState(null); // null = loading
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [cryptoKey, setCryptoKey] = useState(null);
    const [lastActivity, setLastActivity] = useState(Date.now());
    const [error, setError] = useState(null);

    // Check if app is set up on mount
    useEffect(() => {
        const checkSetup = async () => {
            try {
                const setup = await isAppSetup();
                setIsSetup(setup);
            } catch (e) {
                setError('Failed to check app setup');
                setIsSetup(false);
            }
        };
        checkSetup();
    }, []);

    // Session timeout check
    useEffect(() => {
        if (!isUnlocked) return;

        const checkTimeout = () => {
            if (Date.now() - lastActivity > SESSION_TIMEOUT) {
                lock();
            }
        };

        const interval = setInterval(checkTimeout, 60000); // Check every minute

        const updateActivity = () => setLastActivity(Date.now());
        window.addEventListener('mousemove', updateActivity);
        window.addEventListener('keydown', updateActivity);

        return () => {
            clearInterval(interval);
            window.removeEventListener('mousemove', updateActivity);
            window.removeEventListener('keydown', updateActivity);
        };
    }, [isUnlocked, lastActivity]);

    /**
     * Set up initial passphrase
     */
    const setup = useCallback(async (passphrase) => {
        try {
            setError(null);
            const salt = generateSalt();
            const hash = await hashPassphrase(passphrase, salt);
            const key = await deriveKey(passphrase, salt);

            await storeEncryptionData(salt, hash);

            setCryptoKey(key);
            setIsSetup(true);
            setIsUnlocked(true);
            setLastActivity(Date.now());

            return true;
        } catch (e) {
            setError('Failed to set up encryption');
            return false;
        }
    }, []);

    /**
     * Unlock with passphrase
     */
    const unlock = useCallback(async (passphrase) => {
        try {
            setError(null);
            const encData = await getEncryptionData();

            if (!encData) {
                setError('No encryption data found');
                return false;
            }

            const isValid = await verifyPassphrase(passphrase, encData.salt, encData.hash);

            if (!isValid) {
                setError('Incorrect passphrase');
                return false;
            }

            const key = await deriveKey(passphrase, encData.salt);
            setCryptoKey(key);
            setIsUnlocked(true);
            setLastActivity(Date.now());

            return true;
        } catch (e) {
            setError('Failed to unlock');
            return false;
        }
    }, []);

    /**
     * Lock the app
     */
    const lock = useCallback(() => {
        setCryptoKey(null);
        setIsUnlocked(false);
    }, []);

    /**
     * Encrypt data wrapper
     */
    const encryptData = useCallback(async (data) => {
        if (!cryptoKey) throw new Error('Not unlocked');
        return encrypt(data, cryptoKey);
    }, [cryptoKey]);

    /**
     * Decrypt data wrapper
     */
    const decryptData = useCallback(async (encryptedData) => {
        if (!cryptoKey) throw new Error('Not unlocked');
        return decrypt(encryptedData, cryptoKey);
    }, [cryptoKey]);

    const value = {
        isSetup,
        isUnlocked,
        error,
        setup,
        unlock,
        lock,
        encryptData,
        decryptData,
        clearError: () => setError(null)
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
