import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { formatDate, formatCurrency, formatDateDisplay } from '../utils/formatters';
import { sumByType, calculateNet } from '../utils/calculations';

/**
 * Export financial report to PDF
 * @param {Object} options - Export options
 * @param {Array} options.transactions - Transactions to include
 * @param {Array} options.categories - Categories for lookup
 * @param {Object} options.settings - App settings
 * @param {string} options.period - Period description (e.g., "January 2026")
 * @returns {void}
 */
export const exportToPdf = ({ transactions, categories, settings, period }) => {
    const doc = new jsPDF();
    const currency = settings?.currency || 'USD';

    const getCategoryName = (id) => {
        const cat = categories.find(c => c.id === id);
        return cat ? cat.name : 'Unknown';
    };

    // Header
    doc.setFontSize(24);
    doc.setTextColor(99, 102, 241); // Accent color
    doc.text('Clarity Finance', 20, 25);

    doc.setFontSize(12);
    doc.setTextColor(113, 113, 122); // Muted color
    doc.text(`Financial Report - ${period || 'All Time'}`, 20, 35);
    doc.text(`Generated: ${formatDateDisplay(new Date())}`, 20, 42);

    // Summary section
    const income = sumByType(transactions, 'income');
    const expenses = sumByType(transactions, 'expense');
    const net = calculateNet(transactions);

    doc.setFontSize(14);
    doc.setTextColor(24, 24, 27); // Primary color
    doc.text('Summary', 20, 58);

    doc.autoTable({
        startY: 63,
        head: [['Metric', 'Amount']],
        body: [
            ['Total Income', formatCurrency(income, currency)],
            ['Total Expenses', formatCurrency(expenses, currency)],
            ['Net Savings', formatCurrency(net, currency)]
        ],
        theme: 'grid',
        headStyles: {
            fillColor: [99, 102, 241],
            textColor: [255, 255, 255]
        },
        styles: {
            fontSize: 10
        },
        columnStyles: {
            1: { halign: 'right' }
        }
    });

    // Transactions table
    if (transactions.length > 0) {
        doc.setFontSize(14);
        doc.text('Transactions', 20, doc.lastAutoTable.finalY + 15);

        const sortedTransactions = [...transactions].sort(
            (a, b) => new Date(b.date) - new Date(a.date)
        );

        doc.autoTable({
            startY: doc.lastAutoTable.finalY + 20,
            head: [['Date', 'Type', 'Category', 'Description', 'Amount']],
            body: sortedTransactions.map(tx => [
                formatDate(tx.date),
                tx.type === 'income' ? '↑ Income' : '↓ Expense',
                getCategoryName(tx.category),
                tx.description || '-',
                formatCurrency(tx.amount, currency)
            ]),
            theme: 'striped',
            headStyles: {
                fillColor: [99, 102, 241],
                textColor: [255, 255, 255]
            },
            styles: {
                fontSize: 9,
                cellPadding: 3
            },
            columnStyles: {
                0: { cellWidth: 25 },
                1: { cellWidth: 22 },
                2: { cellWidth: 35 },
                3: { cellWidth: 60 },
                4: { halign: 'right', cellWidth: 30 }
            }
        });
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(161, 161, 170);
        doc.text(
            `Page ${i} of ${pageCount}`,
            doc.internal.pageSize.width / 2,
            doc.internal.pageSize.height - 10,
            { align: 'center' }
        );
    }

    doc.save(`clarity-report-${formatDate(new Date(), 'YYYY-MM-DD')}.pdf`);
};
