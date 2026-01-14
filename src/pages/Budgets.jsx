import { useState } from 'react';
import { useData } from '../contexts/DataContext';
import BudgetList from '../components/budget/BudgetList';
import BudgetForm from '../components/budget/BudgetForm';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Icon from '../components/ui/Icon';

const Budgets = () => {
    const { budgets, loading } = useData();
    const [showAddModal, setShowAddModal] = useState(false);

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
                    <h2 className="text-2xl font-bold">Budgets</h2>
                    <p className="text-base-content/60">Track your spending limits</p>
                </div>
                <Button onClick={() => setShowAddModal(true)}>
                    <Icon name="plus" size={18} />
                    Create Budget
                </Button>
            </div>

            {/* Budget List */}
            <BudgetList
                budgets={budgets}
                onAddClick={() => setShowAddModal(true)}
            />

            {/* Add Modal */}
            <Modal
                open={showAddModal}
                onClose={() => setShowAddModal(false)}
                title="Create Budget"
            >
                <BudgetForm onSuccess={() => setShowAddModal(false)} />
            </Modal>
        </div>
    );
};

export default Budgets;
