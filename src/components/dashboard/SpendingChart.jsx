import { useMemo } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { useData } from '../../contexts/DataContext';
import { useTheme } from '../../contexts/ThemeContext';
import { formatCurrency } from '../../utils/formatters';
import { getTopCategories, getCurrentMonthTransactions } from '../../utils/calculations';

ChartJS.register(ArcElement, Tooltip, Legend);

const SpendingChart = () => {
    const { transactions, categories, settings } = useData();
    const { isDark } = useTheme();
    const currency = settings?.currency || 'USD';

    const currentMonthTx = getCurrentMonthTransactions(transactions);
    const topCategories = useMemo(() =>
        getTopCategories(currentMonthTx, categories, 5),
        [currentMonthTx, categories]
    );

    const chartData = {
        labels: topCategories.map(c => c.name),
        datasets: [{
            data: topCategories.map(c => c.amount),
            backgroundColor: topCategories.map(c => c.color),
            borderWidth: 0,
            hoverOffset: 4
        }]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: isDark ? '#27272a' : '#ffffff',
                titleColor: isDark ? '#fafafa' : '#18181b',
                bodyColor: isDark ? '#a1a1aa' : '#52525b',
                borderColor: isDark ? '#3f3f46' : '#e4e4e7',
                borderWidth: 1,
                padding: 12,
                displayColors: true,
                callbacks: {
                    label: (context) => {
                        return ` ${formatCurrency(context.raw, currency)}`;
                    }
                }
            }
        }
    };

    if (topCategories.length === 0) {
        return (
            <div className="card bg-base-100 border border-base-300">
                <div className="card-body">
                    <h3 className="card-title text-base">Spending by Category</h3>
                    <div className="flex items-center justify-center h-48 text-base-content/40">
                        No expenses this month
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="card bg-base-100 border border-base-300">
            <div className="card-body">
                <h3 className="card-title text-base">Spending by Category</h3>

                <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="w-48 h-48">
                        <Doughnut data={chartData} options={options} />
                    </div>

                    <div className="flex-1 space-y-2 w-full">
                        {topCategories.map((category) => (
                            <div key={category.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: category.color }}
                                    />
                                    <span className="text-sm">{category.name}</span>
                                </div>
                                <span className="text-sm font-medium">
                                    {formatCurrency(category.amount, currency)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SpendingChart;
