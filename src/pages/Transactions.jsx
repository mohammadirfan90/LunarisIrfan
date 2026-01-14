import { useState, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import TransactionList from '../components/transaction/TransactionList';
import TransactionForm from '../components/transaction/TransactionForm';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Icon from '../components/ui/Icon';

const Transactions = () => {
    const { transactions, categories, loading } = useData();
    const [showAddModal, setShowAddModal] = useState(false);
    const [filter, setFilter] = useState('all'); // all, income, expense
    const [categoryFilter, setCategoryFilter] = useState('all');

    const filteredTransactions = useMemo(() => {
        return transactions.filter(tx => {
            if (filter !== 'all' && tx.type !== filter) return false;
            if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
            return true;
        });
    }, [transactions, filter, categoryFilter]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <div>
                    <h2 className="text-2xl font-bold">Transactions</h2>
                    <p className="text-base-content/60">
                        {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
                    </p>
                </div>
                <Button onClick={() => setShowAddModal(true)}>
                    <Icon name="plus" size={18} />
                    Add Transaction
                </Button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
                <div className="join">
                    <button
                        className={`join-item btn btn-sm ${filter === 'all' ? 'btn-active' : ''}`}
                        onClick={() => setFilter('all')}
                    >
                        All
                    </button>
                    <button
                        className={`join-item btn btn-sm ${filter === 'income' ? 'btn-active' : ''}`}
                        onClick={() => setFilter('income')}
                    >
                        Income
                    </button>
                    <button
                        className={`join-item btn btn-sm ${filter === 'expense' ? 'btn-active' : ''}`}
                        onClick={() => setFilter('expense')}
                    >
                        Expenses
                    </button>
                </div>

                <select
                    className="select select-bordered select-sm"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                >
                    <option value="all">All Categories</option>
                    {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                </select>
            </div>

            {/* Transaction List */}
            <TransactionList
                transactions={filteredTransactions}
                onAddClick={() => setShowAddModal(true)}
            />

            {/* Add Modal */}
            <Modal
                open={showAddModal}
                onClose={() => setShowAddModal(false)}
                title="Add Transaction"
            >
                <TransactionForm onSuccess={() => setShowAddModal(false)} />
            </Modal>
        </div>
    );
};

export default Transactions;
