import { useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { formatCurrency, formatDateDisplay } from '../../utils/formatters';
import Icon from '../ui/Icon';

const RecentActivity = () => {
    const { transactions, categories, settings } = useData();
    const navigate = useNavigate();
    const currency = settings?.currency || 'USD';

    const getCategoryInfo = (categoryId) => {
        return categories.find(c => c.id === categoryId) || { name: 'Unknown', color: '#71717A', icon: 'more-horizontal' };
    };

    // Get 5 most recent transactions
    const recentTx = [...transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    return (
        <div className="card bg-base-100 border border-base-300">
            <div className="card-body">
                <div className="flex items-center justify-between">
                    <h3 className="card-title text-base">Recent Activity</h3>
                    <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => navigate('/transactions')}
                    >
                        View all
                    </button>
                </div>

                {recentTx.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-base-content/40">
                        <Icon name="wallet" size={32} className="mb-2" />
                        <span>No recent transactions</span>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {recentTx.map((tx) => {
                            const category = getCategoryInfo(tx.category);
                            const isIncome = tx.type === 'income';

                            return (
                                <div key={tx.id} className="flex items-center gap-3">
                                    <div
                                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                                        style={{ backgroundColor: `${category.color}20`, color: category.color }}
                                    >
                                        <Icon name={category.icon} size={18} />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-medium truncate">{category.name}</div>
                                        <div className="text-xs text-base-content/60">
                                            {formatDateDisplay(tx.date)}
                                        </div>
                                    </div>

                                    <span className={`text-sm font-semibold ${isIncome ? 'text-success' : 'text-error'}`}>
                                        {isIncome ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecentActivity;
