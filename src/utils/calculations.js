import { TRANSACTION_TYPES, BUDGET_PERIODS } from './constants';

/**
 * Sum transactions by type
 * @param {Array} transactions - Array of transactions
 * @param {string} type - 'income' or 'expense'
 * @returns {number} Total amount
 */
export const sumByType = (transactions, type) => {
    return transactions
        .filter(t => t.type === type)
        .reduce((sum, t) => sum + t.amount, 0);
};

/**
 * Calculate net savings (income - expenses)
 * @param {Array} transactions - Array of transactions
 * @returns {number} Net amount
 */
export const calculateNet = (transactions) => {
    const income = sumByType(transactions, TRANSACTION_TYPES.INCOME);
    const expenses = sumByType(transactions, TRANSACTION_TYPES.EXPENSE);
    return income - expenses;
};

/**
 * Calculate savings rate as percentage
 * @param {Array} transactions - Array of transactions
 * @returns {number} Savings rate (0-100)
 */
export const calculateSavingsRate = (transactions) => {
    const income = sumByType(transactions, TRANSACTION_TYPES.INCOME);
    if (income === 0) return 0;
    const net = calculateNet(transactions);
    return Math.max(0, (net / income) * 100);
};

/**
 * Group transactions by category
 * @param {Array} transactions - Array of transactions
 * @returns {Object} Transactions grouped by category ID
 */
export const groupByCategory = (transactions) => {
    return transactions.reduce((groups, tx) => {
        const key = tx.category;
        if (!groups[key]) groups[key] = [];
        groups[key].push(tx);
        return groups;
    }, {});
};

/**
 * Get top spending categories
 * @param {Array} transactions - Array of transactions
 * @param {Array} categories - Array of category objects
 * @param {number} limit - Number of categories to return
 * @returns {Array} Top categories with amounts
 */
export const getTopCategories = (transactions, categories, limit = 5) => {
    const expensesByCategory = transactions
        .filter(t => t.type === TRANSACTION_TYPES.EXPENSE)
        .reduce((acc, tx) => {
            acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
            return acc;
        }, {});

    return Object.entries(expensesByCategory)
        .map(([categoryId, amount]) => {
            const category = categories.find(c => c.id === categoryId) || { name: 'Unknown', color: '#71717A' };
            return {
                id: categoryId,
                name: category.name,
                color: category.color,
                amount
            };
        })
        .sort((a, b) => b.amount - a.amount)
        .slice(0, limit);
};

/**
 * Get period boundaries
 * @param {string} period - 'weekly', 'monthly', or 'yearly'
 * @param {Date} referenceDate - Reference date
 * @returns {{ start: Date, end: Date }}
 */
export const getPeriodBounds = (period, referenceDate = new Date()) => {
    const date = new Date(referenceDate);
    let start, end;

    switch (period) {
        case BUDGET_PERIODS.WEEKLY:
            const dayOfWeek = date.getDay();
            start = new Date(date);
            start.setDate(date.getDate() - dayOfWeek);
            start.setHours(0, 0, 0, 0);
            end = new Date(start);
            end.setDate(start.getDate() + 6);
            end.setHours(23, 59, 59, 999);
            break;

        case BUDGET_PERIODS.YEARLY:
            start = new Date(date.getFullYear(), 0, 1, 0, 0, 0, 0);
            end = new Date(date.getFullYear(), 11, 31, 23, 59, 59, 999);
            break;

        case BUDGET_PERIODS.MONTHLY:
        default:
            start = new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
            end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
            break;
    }

    return { start, end };
};

/**
 * Check if date is within period
 * @param {string|Date} date - Date to check
 * @param {string} period - Period type
 * @param {Date} referenceDate - Reference date
 * @returns {boolean}
 */
export const isWithinPeriod = (date, period, referenceDate = new Date()) => {
    const { start, end } = getPeriodBounds(period, referenceDate);
    const checkDate = new Date(date);
    return checkDate >= start && checkDate <= end;
};

/**
 * Calculate budget progress
 * @param {Object} budget - Budget object
 * @param {Array} transactions - Array of transactions
 * @param {Array} categories - Array of category objects (optional, for name-based matching)
 * @returns {{ spent: number, remaining: number, percentage: number, status: string }}
 */
export const calculateBudgetProgress = (budget, transactions, categories = []) => {
    // Get the budget's category name for fallback matching
    const budgetCategory = categories.find(c => c.id === budget.category);
    const budgetCategoryName = budgetCategory?.name?.toLowerCase();

    const spent = transactions
        .filter(t => {
            // Primary: match by category ID
            if (t.category === budget.category) return true;

            // Fallback: match by category name (case-insensitive)
            if (budgetCategoryName && categories.length > 0) {
                const txCategory = categories.find(c => c.id === t.category);
                if (txCategory?.name?.toLowerCase() === budgetCategoryName) return true;
            }

            return false;
        })
        .filter(t => t.type === TRANSACTION_TYPES.EXPENSE)
        .filter(t => isWithinPeriod(t.date, budget.period))
        .reduce((sum, t) => sum + t.amount, 0);

    const remaining = Math.max(0, budget.amount - spent);
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

    let status = 'healthy';
    if (spent > budget.amount) {
        status = 'exceeded';
    } else if (percentage >= 80) {
        status = 'warning';
    }

    return { spent, remaining, percentage, status };
};

/**
 * Get last N months
 * @param {number} n - Number of months
 * @returns {Array<Date>} Array of month start dates
 */
export const getLastMonths = (n) => {
    const months = [];
    const now = new Date();

    for (let i = n - 1; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push(date);
    }

    return months;
};

/**
 * Sum transactions for a specific month
 * @param {Array} transactions - Array of transactions
 * @param {Date} month - Month date
 * @param {string} type - Transaction type
 * @returns {number} Total amount
 */
export const sumForMonth = (transactions, month, type) => {
    const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
    const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0, 23, 59, 59, 999);

    return transactions
        .filter(t => t.type === type)
        .filter(t => {
            const date = new Date(t.date);
            return date >= monthStart && date <= monthEnd;
        })
        .reduce((sum, t) => sum + t.amount, 0);
};

/**
 * Calculate monthly trend data
 * @param {Array} transactions - Array of transactions
 * @param {number} months - Number of months to include
 * @returns {Array} Trend data for charts
 */
export const calculateMonthlyTrend = (transactions, months = 6) => {
    return getLastMonths(months).map(month => ({
        month,
        income: sumForMonth(transactions, month, TRANSACTION_TYPES.INCOME),
        expenses: sumForMonth(transactions, month, TRANSACTION_TYPES.EXPENSE)
    }));
};

/**
 * Filter transactions by date range
 * @param {Array} transactions - Array of transactions
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Array} Filtered transactions
 */
export const filterByDateRange = (transactions, startDate, endDate) => {
    return transactions.filter(t => {
        const date = new Date(t.date);
        return date >= startDate && date <= endDate;
    });
};

/**
 * Get current month transactions
 * @param {Array} transactions - Array of transactions
 * @returns {Array} Current month transactions
 */
export const getCurrentMonthTransactions = (transactions) => {
    const { start, end } = getPeriodBounds(BUDGET_PERIODS.MONTHLY);
    return filterByDateRange(transactions, start, end);
};
