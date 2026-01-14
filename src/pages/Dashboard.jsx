import { useState } from 'react';
import { useData } from '../contexts/DataContext';
import SummaryCards from '../components/dashboard/SummaryCards';
import SpendingChart from '../components/dashboard/SpendingChart';
import TrendChart from '../components/dashboard/TrendChart';
import RecentActivity from '../components/dashboard/RecentActivity';
import TransactionForm from '../components/transaction/TransactionForm';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Icon from '../components/ui/Icon';

const Dashboard = () => {
    const { loading } = useData();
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
            {/* Quick Action */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold">This Month</h2>
                    <p className="text-base-content/60">Your financial overview</p>
                </div>
                <Button onClick={() => setShowAddModal(true)}>
                    <Icon name="plus" size={18} />
                    Add Transaction
                </Button>
            </div>

            {/* Summary Cards */}
            <SummaryCards />

            {/* Charts Row */}
            <div className="grid gap-6 lg:grid-cols-2">
                <SpendingChart />
                <TrendChart />
            </div>

            {/* Recent Activity */}
            <RecentActivity />

            {/* Add Transaction Modal */}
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

export default Dashboard;
