/**
 * Format currency value
 * @param {number} amount - The amount to format
 * @param {string} currency - Currency code (default: USD)
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
};

/**
 * Format date according to specified format
 * @param {string|Date} date - Date to format
 * @param {string} format - Format string (MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD)
 * @returns {string} Formatted date string
 */
export const formatDate = (date, format = 'MM/DD/YYYY') => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();

    switch (format) {
        case 'DD/MM/YYYY':
            return `${day}/${month}/${year}`;
        case 'YYYY-MM-DD':
            return `${year}-${month}-${day}`;
        case 'MM/DD/YYYY':
        default:
            return `${month}/${day}/${year}`;
    }
};

/**
 * Format date for display (e.g., "Jan 14, 2026")
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date string
 */
export const formatDateDisplay = (date) => {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(new Date(date));
};

/**
 * Format month for charts (e.g., "Jan 2026")
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted month string
 */
export const formatMonth = (date) => {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        year: 'numeric'
    }).format(new Date(date));
};

/**
 * Format short month (e.g., "Jan")
 * @param {string|Date} date - Date to format
 * @returns {string} Short month name
 */
export const formatShortMonth = (date) => {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short'
    }).format(new Date(date));
};

/**
 * Format percentage
 * @param {number} value - Value to format as percentage
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted percentage string
 */
export const formatPercentage = (value, decimals = 1) => {
    return `${value.toFixed(decimals)}%`;
};

/**
 * Format large numbers with abbreviations (K, M, B)
 * @param {number} num - Number to format
 * @returns {string} Abbreviated number string
 */
export const formatCompactNumber = (num) => {
    if (Math.abs(num) >= 1e9) {
        return (num / 1e9).toFixed(1) + 'B';
    }
    if (Math.abs(num) >= 1e6) {
        return (num / 1e6).toFixed(1) + 'M';
    }
    if (Math.abs(num) >= 1e3) {
        return (num / 1e3).toFixed(1) + 'K';
    }
    return num.toFixed(0);
};

/**
 * Get relative time string (e.g., "2 days ago")
 * @param {string|Date} date - Date to compare
 * @returns {string} Relative time string
 */
export const formatRelativeTime = (date) => {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now - then;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
};

/**
 * Capitalize first letter of string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
export const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
};
