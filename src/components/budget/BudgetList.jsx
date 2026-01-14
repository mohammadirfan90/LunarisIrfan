import { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { formatCurrency, capitalize } from '../../utils/formatters';
import { calculateBudgetProgress } from '../../utils/calculations';
import Icon from '../ui/Icon';
import EmptyState from '../ui/EmptyState';
import BudgetForm from './BudgetForm';
import Modal from '../ui/Modal';

const BudgetList = ({ budgets, onAddClick }) => {
    const { categories, transactions, settings, deleteBudget } = useData();
    const [editingBudget, setEditingBudget] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const getCategoryInfo = (categoryId) => {
        return categories.find(c => c.id === categoryId) || { name: 'Unknown', color: '#71717A', icon: 'more-horizontal' };
    };

    const handleDelete = async (id) => {
        try {
            await deleteBudget(id);
            setDeletingId(null);
        } catch (e) {
            console.error('Failed to delete budget:', e);
        }
    };

    if (!budgets || budgets.length === 0) {
        return (
            <EmptyState
                icon="pie-chart"
                title="No budgets yet"
                description="Create budgets to track your spending limits by category."
                actionLabel="Create Budget"
                onAction={onAddClick}
            />
        );
    }

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {budgets.map((budget) => {
                    const category = getCategoryInfo(budget.category);
                    const progress = calculateBudgetProgress(budget, transactions, categories);
                    const progressPercent = Math.min(progress.percentage, 100);

                    // Debug logging
                    console.log(`Budget: ${category.name}`, {
                        budgetCategoryId: budget.category,
                        matchingTransactions: transactions.filter(t => t.category === budget.category && t.type === 'expense'),
                        progress
                    });

                    const statusColors = {
                        healthy: 'bg-success',
                        warning: 'bg-warning',
                        exceeded: 'bg-error'
                    };

                    return (
                        <div
                            key={budget.id}
                            className="card bg-base-100 border border-base-300"
                        >
                            <div className="card-body">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-10 h-10 rounded-full flex items-center justify-center"
                                            style={{ backgroundColor: `${category.color}20`, color: category.color }}
                                        >
                                            <Icon name={category.icon} size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold">{category.name}</h3>
                                            <span className="text-sm text-base-content/60">
                                                {capitalize(budget.period)}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="dropdown dropdown-end">
                                        <label tabIndex={0} className="btn btn-ghost btn-sm btn-circle">
                                            <Icon name="more-horizontal" size={16} />
                                        </label>
                                        <ul tabIndex={0} className="dropdown-content menu p-2 shadow-lg bg-base-100 rounded-box w-40 border border-base-300">
                                            <li><button onClick={() => setEditingBudget(budget)}>Edit</button></li>
                                            <li><button onClick={() => setDeletingId(budget.id)} className="text-error">Delete</button></li>
                                        </ul>
                                    </div>
                                </div>

                                {/* Progress */}
                                <div className="mt-4">
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-base-content/60">Spent</span>
                                        <span className="font-medium">
                                            {formatCurrency(progress.spent, settings?.currency)} / {formatCurrency(budget.amount, settings?.currency)}
                                        </span>
                                    </div>
                                    <div className="w-full bg-base-200 rounded-full h-2.5">
                                        <div
                                            className={`h-2.5 rounded-full transition-all ${statusColors[progress.status]}`}
                                            style={{ width: `${progressPercent}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-sm mt-1">
                                        <span className={progress.status === 'exceeded' ? 'text-error' : 'text-base-content/60'}>
                                            {progress.status === 'exceeded'
                                                ? `Over by ${formatCurrency(progress.spent - budget.amount, settings?.currency)}`
                                                : `${formatCurrency(progress.remaining, settings?.currency)} left`
                                            }
                                        </span>
                                        <span className="text-base-content/60">
                                            {progress.percentage.toFixed(0)}%
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Edit Modal */}
            <Modal
                open={!!editingBudget}
                onClose={() => setEditingBudget(null)}
                title="Edit Budget"
            >
                <BudgetForm
                    budget={editingBudget}
                    onSuccess={() => setEditingBudget(null)}
                    onCancel={() => setEditingBudget(null)}
                />
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                open={!!deletingId}
                onClose={() => setDeletingId(null)}
                title="Delete Budget"
                size="sm"
            >
                <p className="py-4">
                    Are you sure you want to delete this budget? This action cannot be undone.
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

export default BudgetList;
