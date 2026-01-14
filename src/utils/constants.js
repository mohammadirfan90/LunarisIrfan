// Database constants
export const DB_NAME = 'clarity-finance-db';
export const DB_VERSION = 1;

// Store names
export const STORES = {
  TRANSACTIONS: 'transactions',
  BUDGETS: 'budgets',
  CATEGORIES: 'categories',
  SETTINGS: 'settings',
  ENCRYPTION: 'encryption'
};

// Transaction types
export const TRANSACTION_TYPES = {
  INCOME: 'income',
  EXPENSE: 'expense'
};

// Budget periods
export const BUDGET_PERIODS = {
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly'
};

// Default categories
export const DEFAULT_CATEGORIES = [
  // Income categories
  { name: 'Salary', type: 'income', icon: 'briefcase', color: '#10B981' },
  { name: 'Freelance', type: 'income', icon: 'laptop', color: '#06B6D4' },
  { name: 'Investments', type: 'income', icon: 'trending-up', color: '#8B5CF6' },
  { name: 'Other Income', type: 'income', icon: 'plus-circle', color: '#6366F1' },
  
  // Expense categories
  { name: 'Housing', type: 'expense', icon: 'home', color: '#EF4444' },
  { name: 'Transportation', type: 'expense', icon: 'car', color: '#F97316' },
  { name: 'Groceries', type: 'expense', icon: 'shopping-cart', color: '#F59E0B' },
  { name: 'Utilities', type: 'expense', icon: 'zap', color: '#EAB308' },
  { name: 'Healthcare', type: 'expense', icon: 'heart', color: '#EC4899' },
  { name: 'Entertainment', type: 'expense', icon: 'film', color: '#A855F7' },
  { name: 'Dining', type: 'expense', icon: 'coffee', color: '#14B8A6' },
  { name: 'Shopping', type: 'expense', icon: 'shopping-bag', color: '#F43F5E' },
  { name: 'Education', type: 'expense', icon: 'book', color: '#3B82F6' },
  { name: 'Personal', type: 'expense', icon: 'user', color: '#6366F1' },
  { name: 'Other Expense', type: 'expense', icon: 'more-horizontal', color: '#71717A' }
];

// Encryption constants
export const ENCRYPTION = {
  ALGORITHM: 'AES-GCM',
  KEY_LENGTH: 256,
  IV_LENGTH: 12,
  SALT_LENGTH: 16,
  ITERATIONS: 100000
};

// Session timeout (30 minutes)
export const SESSION_TIMEOUT = 30 * 60 * 1000;

// Currency options
export const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka' }
];

// Date format options
export const DATE_FORMATS = [
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' }
];

// Theme options
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system'
};

// Chart colors
export const CHART_COLORS = {
  income: '#10B981',
  expense: '#EF4444',
  savings: '#6366F1',
  grid: '#E4E4E7',
  gridDark: '#3F3F46'
};
