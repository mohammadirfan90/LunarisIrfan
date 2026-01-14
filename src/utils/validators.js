import { TRANSACTION_TYPES, BUDGET_PERIODS } from './constants';

/**
 * Validate transaction data
 * @param {Object} transaction - Transaction object to validate
 * @returns {{ valid: boolean, errors: string[] }}
 */
export const validateTransaction = (transaction) => {
    const errors = [];

    if (!transaction.type || !Object.values(TRANSACTION_TYPES).includes(transaction.type)) {
        errors.push('Transaction type must be "income" or "expense"');
    }

    if (typeof transaction.amount !== 'number' || transaction.amount <= 0) {
        errors.push('Amount must be a positive number');
    }

    if (!transaction.category) {
        errors.push('Category is required');
    }

    if (!transaction.date) {
        errors.push('Date is required');
    } else if (isNaN(new Date(transaction.date).getTime())) {
        errors.push('Invalid date format');
    }

    if (transaction.description && transaction.description.length > 500) {
        errors.push('Description must be 500 characters or less');
    }

    return {
        valid: errors.length === 0,
        errors
    };
};

/**
 * Validate budget data
 * @param {Object} budget - Budget object to validate
 * @returns {{ valid: boolean, errors: string[] }}
 */
export const validateBudget = (budget) => {
    const errors = [];

    if (!budget.category) {
        errors.push('Category is required');
    }

    if (typeof budget.amount !== 'number' || budget.amount <= 0) {
        errors.push('Budget amount must be a positive number');
    }

    if (!budget.period || !Object.values(BUDGET_PERIODS).includes(budget.period)) {
        errors.push('Budget period must be "weekly", "monthly", or "yearly"');
    }

    return {
        valid: errors.length === 0,
        errors
    };
};

/**
 * Validate category data
 * @param {Object} category - Category object to validate
 * @returns {{ valid: boolean, errors: string[] }}
 */
export const validateCategory = (category) => {
    const errors = [];

    if (!category.name || category.name.trim().length === 0) {
        errors.push('Category name is required');
    }

    if (category.name && category.name.length > 50) {
        errors.push('Category name must be 50 characters or less');
    }

    if (!category.type || !Object.values(TRANSACTION_TYPES).includes(category.type)) {
        errors.push('Category type must be "income" or "expense"');
    }

    if (category.color && !/^#[0-9A-Fa-f]{6}$/.test(category.color)) {
        errors.push('Invalid color format (must be hex like #FFFFFF)');
    }

    return {
        valid: errors.length === 0,
        errors
    };
};

/**
 * Validate passphrase strength
 * @param {string} passphrase - Passphrase to validate
 * @returns {{ valid: boolean, strength: string, errors: string[] }}
 */
export const validatePassphrase = (passphrase) => {
    const errors = [];
    let strength = 'weak';

    if (!passphrase || passphrase.length < 8) {
        errors.push('Passphrase must be at least 8 characters');
    }

    if (passphrase) {
        let score = 0;
        if (passphrase.length >= 8) score++;
        if (passphrase.length >= 12) score++;
        if (/[a-z]/.test(passphrase)) score++;
        if (/[A-Z]/.test(passphrase)) score++;
        if (/[0-9]/.test(passphrase)) score++;
        if (/[^a-zA-Z0-9]/.test(passphrase)) score++;

        if (score <= 2) strength = 'weak';
        else if (score <= 4) strength = 'medium';
        else strength = 'strong';
    }

    return {
        valid: errors.length === 0,
        strength,
        errors
    };
};

/**
 * Check if a date string is valid
 * @param {string} dateString - Date string to check
 * @returns {boolean}
 */
export const isValidDate = (dateString) => {
    const date = new Date(dateString);
    return !isNaN(date.getTime());
};

/**
 * Check if amount is a valid positive number
 * @param {any} amount - Value to check
 * @returns {boolean}
 */
export const isValidAmount = (amount) => {
    const num = parseFloat(amount);
    return !isNaN(num) && num > 0 && isFinite(num);
};
