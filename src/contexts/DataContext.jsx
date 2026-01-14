import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
    getAllItems,
    addItem,
    updateItem,
    deleteItem,
    getSettings,
    updateSettings as updateDbSettings,
    initializeDefaultCategories
} from '../services/db';
import { useAuth } from './AuthContext';
import { STORES } from '../utils/constants';

const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
    const { isUnlocked, encryptData, decryptData } = useAuth();

    const [transactions, setTransactions] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [settings, setSettings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load all data when unlocked
    useEffect(() => {
        if (!isUnlocked) {
            setTransactions([]);
            setBudgets([]);
            setCategories([]);
            setSettings(null);
            setLoading(true);
            return;
        }

        loadAllData();
    }, [isUnlocked]);

    /**
     * Load all data from IndexedDB and decrypt
     */
    const loadAllData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Initialize default categories if needed
            await initializeDefaultCategories();

            // Load categories (not encrypted)
            const cats = await getAllItems(STORES.CATEGORIES);
            setCategories(cats);

            // Load settings
            const settingsData = await getSettings();
            setSettings(settingsData);

            // Load and decrypt transactions
            const encryptedTx = await getAllItems(STORES.TRANSACTIONS);
            const decryptedTx = await Promise.all(
                encryptedTx.map(async (item) => {
                    try {
                        const decrypted = await decryptData(item.encrypted);
                        return { ...decrypted, id: item.id, createdAt: item.createdAt, updatedAt: item.updatedAt };
                    } catch (e) {
                        console.error('Failed to decrypt transaction:', item.id);
                        return null;
                    }
                })
            );
            setTransactions(decryptedTx.filter(Boolean));

            // Load and decrypt budgets
            const encryptedBudgets = await getAllItems(STORES.BUDGETS);
            const decryptedBudgets = await Promise.all(
                encryptedBudgets.map(async (item) => {
                    try {
                        const decrypted = await decryptData(item.encrypted);
                        return { ...decrypted, id: item.id, createdAt: item.createdAt, updatedAt: item.updatedAt };
                    } catch (e) {
                        console.error('Failed to decrypt budget:', item.id);
                        return null;
                    }
                })
            );
            setBudgets(decryptedBudgets.filter(Boolean));

            setLoading(false);
        } catch (e) {
            setError('Failed to load data');
            setLoading(false);
        }
    };

    // Transaction CRUD
    const addTransaction = useCallback(async (transaction) => {
        try {
            const encrypted = await encryptData(transaction);
            const id = await addItem(STORES.TRANSACTIONS, { encrypted });
            const newTx = { ...transaction, id, createdAt: Date.now(), updatedAt: Date.now() };
            setTransactions(prev => [...prev, newTx]);
            return id;
        } catch (e) {
            throw new Error('Failed to add transaction');
        }
    }, [encryptData]);

    const updateTransaction = useCallback(async (id, updates) => {
        try {
            const existing = transactions.find(t => t.id === id);
            if (!existing) throw new Error('Transaction not found');

            const updated = { ...existing, ...updates };
            const encrypted = await encryptData(updated);
            await updateItem(STORES.TRANSACTIONS, id, { encrypted });

            setTransactions(prev =>
                prev.map(t => t.id === id ? { ...updated, updatedAt: Date.now() } : t)
            );
        } catch (e) {
            throw new Error('Failed to update transaction');
        }
    }, [transactions, encryptData]);

    const deleteTransaction = useCallback(async (id) => {
        try {
            await deleteItem(STORES.TRANSACTIONS, id);
            setTransactions(prev => prev.filter(t => t.id !== id));
        } catch (e) {
            throw new Error('Failed to delete transaction');
        }
    }, []);

    // Budget CRUD
    const addBudget = useCallback(async (budget) => {
        try {
            const encrypted = await encryptData(budget);
            const id = await addItem(STORES.BUDGETS, { encrypted });
            const newBudget = { ...budget, id, createdAt: Date.now(), updatedAt: Date.now() };
            setBudgets(prev => [...prev, newBudget]);
            return id;
        } catch (e) {
            throw new Error('Failed to add budget');
        }
    }, [encryptData]);

    const updateBudget = useCallback(async (id, updates) => {
        try {
            const existing = budgets.find(b => b.id === id);
            if (!existing) throw new Error('Budget not found');

            const updated = { ...existing, ...updates };
            const encrypted = await encryptData(updated);
            await updateItem(STORES.BUDGETS, id, { encrypted });

            setBudgets(prev =>
                prev.map(b => b.id === id ? { ...updated, updatedAt: Date.now() } : b)
            );
        } catch (e) {
            throw new Error('Failed to update budget');
        }
    }, [budgets, encryptData]);

    const deleteBudget = useCallback(async (id) => {
        try {
            await deleteItem(STORES.BUDGETS, id);
            setBudgets(prev => prev.filter(b => b.id !== id));
        } catch (e) {
            throw new Error('Failed to delete budget');
        }
    }, []);

    // Category CRUD
    const addCategory = useCallback(async (category) => {
        try {
            const id = await addItem(STORES.CATEGORIES, { ...category, isDefault: false });
            const newCat = { ...category, id, isDefault: false, createdAt: Date.now() };
            setCategories(prev => [...prev, newCat]);
            return id;
        } catch (e) {
            throw new Error('Failed to add category');
        }
    }, []);

    const updateCategory = useCallback(async (id, updates) => {
        try {
            await updateItem(STORES.CATEGORIES, id, updates);
            setCategories(prev =>
                prev.map(c => c.id === id ? { ...c, ...updates } : c)
            );
        } catch (e) {
            throw new Error('Failed to update category');
        }
    }, []);

    const deleteCategory = useCallback(async (id) => {
        try {
            await deleteItem(STORES.CATEGORIES, id);
            setCategories(prev => prev.filter(c => c.id !== id));
        } catch (e) {
            throw new Error('Failed to delete category');
        }
    }, []);

    // Settings
    const updateSettings = useCallback(async (updates) => {
        try {
            await updateDbSettings(updates);
            setSettings(prev => ({ ...prev, ...updates }));
        } catch (e) {
            throw new Error('Failed to update settings');
        }
    }, []);

    const value = {
        transactions,
        budgets,
        categories,
        settings,
        loading,
        error,

        addTransaction,
        updateTransaction,
        deleteTransaction,

        addBudget,
        updateBudget,
        deleteBudget,

        addCategory,
        updateCategory,
        deleteCategory,

        updateSettings,
        reloadData: loadAllData
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};
