import { formatDate, formatCurrency, formatDateDisplay } from '../utils/formatters';

/**
 * Export data to CSV format
 * @param {Array} transactions - Transactions to export
 * @param {Array} categories - Categories for lookup
 * @param {string} currency - Currency code
 * @returns {void}
 */
export const exportToCsv = (transactions, categories, currency = 'USD') => {
    const getCategoryName = (id) => {
        const cat = categories.find(c => c.id === id);
        return cat ? cat.name : 'Unknown';
    };

    const headers = ['Date', 'Type', 'Category', 'Description', 'Amount'];

    const rows = transactions
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .map(tx => [
            formatDate(tx.date, 'YYYY-MM-DD'),
            tx.type,
            getCategoryName(tx.category),
            `"${(tx.description || '').replace(/"/g, '""')}"`,
            tx.amount.toFixed(2)
        ]);

    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');

    downloadFile(csv, 'text/csv', `clarity-transactions-${formatDate(new Date(), 'YYYY-MM-DD')}.csv`);
};

/**
 * Download a blob as a file
 * @param {string} content - File content
 * @param {string} mimeType - MIME type
 * @param {string} filename - File name
 */
const downloadFile = (content, mimeType, filename) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

export { downloadFile };
