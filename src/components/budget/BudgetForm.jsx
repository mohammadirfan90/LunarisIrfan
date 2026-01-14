import { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { validateBudget } from '../../utils/validators';
import { BUDGET_PERIODS } from '../../utils/constants';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

const periodOptions = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' }
];

const BudgetForm = ({ budget, onSuccess, onCancel }) => {
    const { categories, addBudget, updateBudget } = useData();
    const isEdit = !!budget;

    const [formData, setFormData] = useState({
        category: '',
        amount: '',
        period: 'monthly'
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (budget) {
            setFormData({
                category: budget.category,
                amount: String(budget.amount),
                period: budget.period
            });
        }
    }, [budget]);

    // Only expense categories for budgets
    const categoryOptions = categories
        .filter(c => c.type === 'expense')
        .map(c => ({ value: c.id, label: c.name }));

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setErrors(prev => ({ ...prev, [field]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = {
            ...formData,
            amount: parseFloat(formData.amount)
        };

        const validation = validateBudget(data);
        if (!validation.valid) {
            const newErrors = {};
            validation.errors.forEach(err => {
                if (err.includes('Category')) newErrors.category = err;
                else if (err.includes('amount')) newErrors.amount = err;
                else if (err.includes('period')) newErrors.period = err;
            });
            setErrors(newErrors);
            return;
        }

        setLoading(true);
        try {
            if (isEdit) {
                await updateBudget(budget.id, data);
            } else {
                await addBudget(data);
            }
            onSuccess?.();
        } catch (e) {
            setErrors({ submit: 'Failed to save budget' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Category */}
            <Select
                label="Category"
                options={categoryOptions}
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                placeholder="Select category"
                error={errors.category}
            />

            {/* Amount */}
            <Input
                label="Budget Amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                error={errors.amount}
            />

            {/* Period */}
            <Select
                label="Period"
                options={periodOptions}
                value={formData.period}
                onChange={(e) => handleChange('period', e.target.value)}
                error={errors.period}
            />

            {errors.submit && (
                <div className="alert alert-error">
                    <span>{errors.submit}</span>
                </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-2">
                {onCancel && (
                    <Button type="button" variant="ghost" onClick={onCancel} className="flex-1">
                        Cancel
                    </Button>
                )}
                <Button type="submit" loading={loading} className="flex-1">
                    {isEdit ? 'Update' : 'Create'} Budget
                </Button>
            </div>
        </form>
    );
};

export default BudgetForm;
