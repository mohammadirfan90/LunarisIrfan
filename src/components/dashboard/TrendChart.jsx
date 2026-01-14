import { useMemo } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useData } from '../../contexts/DataContext';
import { useTheme } from '../../contexts/ThemeContext';
import { formatShortMonth } from '../../utils/formatters';
import { calculateMonthlyTrend } from '../../utils/calculations';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const TrendChart = () => {
    const { transactions, settings } = useData();
    const { isDark } = useTheme();

    const trendData = useMemo(() =>
        calculateMonthlyTrend(transactions, 6),
        [transactions]
    );

    const chartData = {
        labels: trendData.map(d => formatShortMonth(d.month)),
        datasets: [
            {
                label: 'Income',
                data: trendData.map(d => d.income),
                backgroundColor: '#10B981',
                borderRadius: 6
            },
            {
                label: 'Expenses',
                data: trendData.map(d => d.expenses),
                backgroundColor: '#EF4444',
                borderRadius: 6
            }
        ]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                align: 'end',
                labels: {
                    boxWidth: 12,
                    boxHeight: 12,
                    borderRadius: 6,
                    useBorderRadius: true,
                    color: isDark ? '#a1a1aa' : '#52525b',
                    font: { size: 12 }
                }
            },
            tooltip: {
                backgroundColor: isDark ? '#27272a' : '#ffffff',
                titleColor: isDark ? '#fafafa' : '#18181b',
                bodyColor: isDark ? '#a1a1aa' : '#52525b',
                borderColor: isDark ? '#3f3f46' : '#e4e4e7',
                borderWidth: 1,
                padding: 12
            }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: isDark ? '#71717a' : '#a1a1aa' }
            },
            y: {
                grid: {
                    color: isDark ? '#3f3f46' : '#e4e4e7',
                    drawBorder: false
                },
                ticks: { color: isDark ? '#71717a' : '#a1a1aa' },
                beginAtZero: true
            }
        }
    };

    return (
        <div className="card bg-base-100 border border-base-300">
            <div className="card-body">
                <h3 className="card-title text-base">Monthly Trend</h3>
                <div className="h-64">
                    <Bar data={chartData} options={options} />
                </div>
            </div>
        </div>
    );
};

export default TrendChart;
