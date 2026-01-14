import { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { validateTransaction } from '../../utils/validators';
import { TRANSACTION_TYPES } from '../../utils/constants';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

const TransactionForm = ({ transaction, onSuccess, onCancel }) => {
    const { categories, addTransaction, updateTransaction } = useData();
    const isEdit = !!transaction;

    const [formData, setFormData] = useState({
        type: 'expense',
        amount: '',
        category: '',
        description: '',
        date: new Date().toISOString().split('T')[0]
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (transaction) {
            setFormData({
                type: transaction.type,
                amount: String(transaction.amount),
                category: transaction.category,
                description: transaction.description || '',
                date: transaction.date
            });
        }
    }, [transaction]);

    const filteredCategories = categories
        .filter(c => c.type === formData.type)
        .map(c => ({ value: c.id, label: c.name }));

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setErrors(prev => ({ ...prev, [field]: undefined }));

        // Reset category when type changes
        if (field === 'type') {
            setFormData(prev => ({ ...prev, category: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = {
            ...formData,
            amount: parseFloat(formData.amount)
        };

        const validation = validateTransaction(data);
        if (!validation.valid) {
            const newErrors = {};
            validation.errors.forEach(err => {
                if (err.includes('type')) newErrors.type = err;
                else if (err.includes('Amount')) newErrors.amount = err;
                else if (err.includes('Category')) newErrors.category = err;
                else if (err.includes('Date')) newErrors.date = err;
            });
            setErrors(newErrors);
            return;
        }

        setLoading(true);
        try {
            if (isEdit) {
                await updateTransaction(transaction.id, data);
            } else {
                await addTransaction(data);
            }
            onSuccess?.();
        } catch (e) {
            setErrors({ submit: 'Failed to save transaction' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Transaction Type Toggle */}
            <div className="flex gap-2">
                <button
                    type="button"
                    className={`flex-1 btn ${formData.type === 'expense' ? 'btn-error' : 'btn-ghost'}`}
                    onClick={() => handleChange('type', 'expense')}
                >
                    Expense
                </button>
                <button
                    type="button"
                    className={`flex-1 btn ${formData.type === 'income' ? 'btn-success' : 'btn-ghost'}`}
                    onClick={() => handleChange('type', 'income')}
                >
                    Income
                </button>
            </div>

            {/* Amount */}
            <Input
                label="Amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                error={errors.amount}
            />

            {/* Category */}
            <Select
                label="Category"
                options={filteredCategories}
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                placeholder="Select category"
                error={errors.category}
            />

            {/* Description */}
            <Input
                label="Description (optional)"
                type="text"
                placeholder="What was this for?"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
            />

            {/* Date */}
            <Input
                label="Date"
                type="date"
                value={formData.date}
                onChange={(e) => handleChange('date', e.target.value)}
                error={errors.date}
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
                    {isEdit ? 'Update' : 'Add'} Transaction
                </Button>
            </div>
        </form>
    );
};

export default TransactionForm;
