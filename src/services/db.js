import { DB_NAME, DB_VERSION, STORES, DEFAULT_CATEGORIES } from '../utils/constants';
import { v4 as uuidv4 } from 'uuid';

let db = null;

/**
 * Open/initialize the IndexedDB database
 * @returns {Promise<IDBDatabase>}
 */
export const openDatabase = () => {
    return new Promise((resolve, reject) => {
        if (db) {
            resolve(db);
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            reject(new Error('Failed to open database'));
        };

        request.onsuccess = (event) => {
            db = event.target.result;
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const database = event.target.result;

            // Transactions store
            if (!database.objectStoreNames.contains(STORES.TRANSACTIONS)) {
                const txStore = database.createObjectStore(STORES.TRANSACTIONS, { keyPath: 'id' });
                txStore.createIndex('date', 'date', { unique: false });
                txStore.createIndex('category', 'category', { unique: false });
                txStore.createIndex('type', 'type', { unique: false });
            }

            // Budgets store
            if (!database.objectStoreNames.contains(STORES.BUDGETS)) {
                const budgetStore = database.createObjectStore(STORES.BUDGETS, { keyPath: 'id' });
                budgetStore.createIndex('category', 'category', { unique: false });
                budgetStore.createIndex('period', 'period', { unique: false });
            }

            // Categories store
            if (!database.objectStoreNames.contains(STORES.CATEGORIES)) {
                const catStore = database.createObjectStore(STORES.CATEGORIES, { keyPath: 'id' });
                catStore.createIndex('type', 'type', { unique: false });
                catStore.createIndex('name', 'name', { unique: false });
            }

            // Settings store
            if (!database.objectStoreNames.contains(STORES.SETTINGS)) {
                database.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
            }

            // Encryption store
            if (!database.objectStoreNames.contains(STORES.ENCRYPTION)) {
                database.createObjectStore(STORES.ENCRYPTION, { keyPath: 'key' });
            }
        };
    });
};

/**
 * Generic add operation
 * @param {string} storeName - Store name
 * @param {Object} data - Data to add
 * @returns {Promise<string>} ID of added item
 */
export const addItem = async (storeName, data) => {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);

        const id = data.id || uuidv4();
        const item = {
            ...data,
            id,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        const request = store.add(item);
        request.onsuccess = () => resolve(id);
        request.onerror = () => reject(new Error('Failed to add item'));
    });
};

/**
 * Generic update operation
 * @param {string} storeName - Store name
 * @param {string} id - Item ID
 * @param {Object} updates - Updates to apply
 * @returns {Promise<void>}
 */
export const updateItem = async (storeName, id, updates) => {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);

        const getRequest = store.get(id);
        getRequest.onsuccess = () => {
            const existing = getRequest.result;
            if (!existing) {
                reject(new Error('Item not found'));
                return;
            }

            const updated = {
                ...existing,
                ...updates,
                id, // Ensure ID doesn't change
                updatedAt: Date.now()
            };

            const putRequest = store.put(updated);
            putRequest.onsuccess = () => resolve();
            putRequest.onerror = () => reject(new Error('Failed to update item'));
        };
        getRequest.onerror = () => reject(new Error('Failed to find item'));
    });
};

/**
 * Generic delete operation
 * @param {string} storeName - Store name
 * @param {string} id - Item ID
 * @returns {Promise<void>}
 */
export const deleteItem = async (storeName, id) => {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);

        const request = store.delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(new Error('Failed to delete item'));
    });
};

/**
 * Get single item by ID
 * @param {string} storeName - Store name
 * @param {string} id - Item ID
 * @returns {Promise<Object|null>}
 */
export const getItem = async (storeName, id) => {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);

        const request = store.get(id);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(new Error('Failed to get item'));
    });
};

/**
 * Get all items from a store
 * @param {string} storeName - Store name
 * @returns {Promise<Array>}
 */
export const getAllItems = async (storeName) => {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);

        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(new Error('Failed to get items'));
    });
};

/**
 * Get items by index value
 * @param {string} storeName - Store name
 * @param {string} indexName - Index name
 * @param {any} value - Value to match
 * @returns {Promise<Array>}
 */
export const getItemsByIndex = async (storeName, indexName, value) => {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const index = store.index(indexName);

        const request = index.getAll(value);
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(new Error('Failed to get items by index'));
    });
};

/**
 * Clear all items from a store
 * @param {string} storeName - Store name
 * @returns {Promise<void>}
 */
export const clearStore = async (storeName) => {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);

        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(new Error('Failed to clear store'));
    });
};

/**
 * Initialize default categories if none exist
 * Also cleans up duplicate categories by name
 * @returns {Promise<void>}
 */
export const initializeDefaultCategories = async () => {
    const existing = await getAllItems(STORES.CATEGORIES);
    const existingNames = new Set(existing.map(c => c.name?.toLowerCase()));

    // Only add categories that don't already exist by name
    for (const category of DEFAULT_CATEGORIES) {
        if (!existingNames.has(category.name.toLowerCase())) {
            await addItem(STORES.CATEGORIES, {
                ...category,
                isDefault: true
            });
            existingNames.add(category.name.toLowerCase());
        }
    }

    // Clean up duplicates: keep only the first instance of each name
    const allCategories = await getAllItems(STORES.CATEGORIES);
    const seenNames = new Set();
    for (const cat of allCategories) {
        const nameLower = cat.name?.toLowerCase();
        if (seenNames.has(nameLower)) {
            // This is a duplicate, delete it
            await deleteItem(STORES.CATEGORIES, cat.id);
        } else {
            seenNames.add(nameLower);
        }
    }
};

/**
 * Get or create default settings
 * @returns {Promise<Object>}
 */
export const getSettings = async () => {
    const settings = await getItem(STORES.SETTINGS, 'preferences');
    if (settings) return settings.value;

    const defaultSettings = {
        currency: 'USD',
        theme: 'system',
        firstDayOfWeek: 0,
        dateFormat: 'MM/DD/YYYY'
    };

    await addItem(STORES.SETTINGS, {
        key: 'preferences',
        id: 'preferences',
        value: defaultSettings
    });

    return defaultSettings;
};

/**
 * Update settings
 * @param {Object} updates - Settings updates
 * @returns {Promise<void>}
 */
export const updateSettings = async (updates) => {
    const current = await getSettings();
    const newSettings = { ...current, ...updates };

    await updateItem(STORES.SETTINGS, 'preferences', {
        value: newSettings
    });
};

/**
 * Store encryption salt and hash
 * @param {Uint8Array} salt - Salt
 * @param {string} hash - Passphrase hash
 * @returns {Promise<void>}
 */
export const storeEncryptionData = async (salt, hash) => {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(STORES.ENCRYPTION, 'readwrite');
        const store = transaction.objectStore(STORES.ENCRYPTION);

        const data = {
            key: 'auth',
            salt: Array.from(salt),
            hash: hash,
            createdAt: Date.now()
        };

        const request = store.put(data);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(new Error('Failed to store encryption data'));
    });
};

/**
 * Get encryption data (salt and hash)
 * @returns {Promise<{ salt: Uint8Array, hash: string } | null>}
 */
export const getEncryptionData = async () => {
    const data = await getItem(STORES.ENCRYPTION, 'auth');
    if (!data) return null;

    return {
        salt: new Uint8Array(data.salt),
        hash: data.hash
    };
};

/**
 * Check if app is set up (has encryption data)
 * @returns {Promise<boolean>}
 */
export const isAppSetup = async () => {
    const data = await getEncryptionData();
    return data !== null;
};

/**
 * Delete entire database
 * @returns {Promise<void>}
 */
export const deleteDatabase = () => {
    return new Promise((resolve, reject) => {
        db = null;
        const request = indexedDB.deleteDatabase(DB_NAME);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(new Error('Failed to delete database'));
    });
};
