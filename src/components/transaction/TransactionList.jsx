import { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { formatCurrency, formatDateDisplay } from '../../utils/formatters';
import Icon from '../ui/Icon';
import EmptyState from '../ui/EmptyState';
import TransactionForm from './TransactionForm';
import Modal from '../ui/Modal';

const TransactionList = ({ transactions, onAddClick }) => {
    const { categories, settings, deleteTransaction } = useData();
    const [editingTx, setEditingTx] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const getCategoryInfo = (categoryId) => {
        return categories.find(c => c.id === categoryId) || { name: 'Unknown', color: '#71717A', icon: 'more-horizontal' };
    };

    const handleDelete = async (id) => {
        try {
            await deleteTransaction(id);
            setDeletingId(null);
        } catch (e) {
            console.error('Failed to delete transaction:', e);
        }
    };

    if (!transactions || transactions.length === 0) {
        return (
            <EmptyState
                icon="wallet"
                title="No transactions yet"
                description="Start tracking your income and expenses to see them here."
                actionLabel="Add Transaction"
                onAction={onAddClick}
            />
        );
    }

    // Group transactions by date
    const grouped = transactions
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .reduce((groups, tx) => {
            const date = tx.date;
            if (!groups[date]) groups[date] = [];
            groups[date].push(tx);
            return groups;
        }, {});

    return (
        <>
            <div className="space-y-6">
                {Object.entries(grouped).map(([date, txs]) => (
                    <div key={date}>
                        <h3 className="text-sm font-medium text-base-content/60 mb-3">
                            {formatDateDisplay(date)}
                        </h3>
                        <div className="space-y-2">
                            {txs.map((tx) => {
                                const category = getCategoryInfo(tx.category);
                                const isIncome = tx.type === 'income';

                                return (
                                    <div
                                        key={tx.id}
                                        className="flex items-center gap-3 p-3 bg-base-100 rounded-xl border border-base-300 hover:border-primary/30 transition-colors"
                                    >
                                        <div
                                            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                                            style={{ backgroundColor: `${category.color}20`, color: category.color }}
                                        >
                                            <Icon name={category.icon} size={20} />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium truncate">{category.name}</div>
                                            {tx.description && (
                                                <div className="text-sm text-base-content/60 truncate">
                                                    {tx.description}
                                                </div>
                                            )}
                                        </div>

                                        <div className={`font-semibold ${isIncome ? 'text-success' : 'text-error'}`}>
                                            {isIncome ? '+' : '-'}{formatCurrency(tx.amount, settings?.currency)}
                                        </div>

                                        <div className="dropdown dropdown-end">
                                            <label tabIndex={0} className="btn btn-ghost btn-sm btn-circle">
                                                <Icon name="more-horizontal" size={16} />
                                            </label>
                                            <ul tabIndex={0} className="dropdown-content menu p-2 shadow-lg bg-base-100 rounded-box w-40 border border-base-300">
                                                <li><button onClick={() => setEditingTx(tx)}>Edit</button></li>
                                                <li><button onClick={() => setDeletingId(tx.id)} className="text-error">Delete</button></li>
                                            </ul>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Edit Modal */}
            <Modal
                open={!!editingTx}
                onClose={() => setEditingTx(null)}
                title="Edit Transaction"
            >
                <TransactionForm
                    transaction={editingTx}
                    onSuccess={() => setEditingTx(null)}
                    onCancel={() => setEditingTx(null)}
                />
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                open={!!deletingId}
                onClose={() => setDeletingId(null)}
                title="Delete Transaction"
                size="sm"
            >
                <p className="py-4">
                    Are you sure you want to delete this transaction? This action cannot be undone.
                </p>
                <div className="flex gap-2 justify-end">
                    <button className="btn btn-ghost" onClick={() => setDeletingId(null)}>
                        Cancel
                    </button>
                    <button className="btn btn-error" onClick={() => handleDelete(deletingId)}>
                        Delete
                    </button>
                </div>
            </Modal>
        </>
    );
};

export default TransactionList;
