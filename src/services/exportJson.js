import { formatDate } from '../utils/formatters';
import { downloadFile } from './exportCsv';

/**
 * Export all data to JSON format
 * @param {Object} data - Data to export
 * @param {Array} data.transactions - Transactions
 * @param {Array} data.budgets - Budgets
 * @param {Array} data.categories - Categories
 * @param {Object} data.settings - Settings
 * @returns {void}
 */
export const exportToJson = (data) => {
    const exportData = {
        exportedAt: new Date().toISOString(),
        version: '1.0',
        appName: 'Clarity Finance',
        data: {
            transactions: data.transactions || [],
            budgets: data.budgets || [],
            categories: data.categories || [],
            settings: data.settings || {}
        }
    };

    const json = JSON.stringify(exportData, null, 2);

    downloadFile(
        json,
        'application/json',
        `clarity-backup-${formatDate(new Date(), 'YYYY-MM-DD')}.json`
    );
};

/**
 * Parse and validate imported JSON data
 * @param {string} jsonString - JSON string to parse
 * @returns {{ valid: boolean, data: Object|null, error: string|null }}
 */
export const parseImportJson = (jsonString) => {
    try {
        const parsed = JSON.parse(jsonString);

        if (!parsed.version || !parsed.data) {
            return { valid: false, data: null, error: 'Invalid backup format' };
        }

        if (!parsed.data.transactions || !parsed.data.categories) {
            return { valid: false, data: null, error: 'Missing required data' };
        }

        return { valid: true, data: parsed.data, error: null };
    } catch (e) {
        return { valid: false, data: null, error: 'Invalid JSON format' };
    }
};
