import { useData } from '../../contexts/DataContext';
import { formatCurrency, formatPercentage } from '../../utils/formatters';
import { sumByType, calculateNet, calculateSavingsRate, getCurrentMonthTransactions } from '../../utils/calculations';
import Icon from '../ui/Icon';

const SummaryCards = () => {
    const { transactions, settings } = useData();
    const currency = settings?.currency || 'USD';

    // Get current month transactions
    const currentMonthTx = getCurrentMonthTransactions(transactions);

    const income = sumByType(currentMonthTx, 'income');
    const expenses = sumByType(currentMonthTx, 'expense');
    const net = calculateNet(currentMonthTx);
    const savingsRate = calculateSavingsRate(currentMonthTx);

    const cards = [
        {
            title: 'Income',
            value: formatCurrency(income, currency),
            icon: 'trending-up',
            color: 'text-success',
            bgColor: 'bg-success/10'
        },
        {
            title: 'Expenses',
            value: formatCurrency(expenses, currency),
            icon: 'trending-down',
            color: 'text-error',
            bgColor: 'bg-error/10'
        },
        {
            title: 'Net Savings',
            value: formatCurrency(net, currency),
            icon: 'wallet',
            color: net >= 0 ? 'text-primary' : 'text-error',
            bgColor: net >= 0 ? 'bg-primary/10' : 'bg-error/10'
        },
        {
            title: 'Savings Rate',
            value: formatPercentage(savingsRate),
            icon: 'pie-chart',
            color: 'text-info',
            bgColor: 'bg-info/10'
        }
    ];

    return (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => (
                <div
                    key={card.title}
                    className="card bg-base-100 border border-base-300"
                >
                    <div className="card-body p-4">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${card.bgColor}`}>
                                <Icon name={card.icon} size={20} className={card.color} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm text-base-content/60">{card.title}</p>
                                <p className={`text-lg font-bold truncate ${card.color}`}>
                                    {card.value}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default SummaryCards;
