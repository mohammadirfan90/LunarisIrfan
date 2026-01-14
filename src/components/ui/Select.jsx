import { useId } from 'react';

/**
 * Reusable Select component using DaisyUI
 * @param {Object} props
 * @param {string} props.label
 * @param {Array<{value: string, label: string}>} props.options
 * @param {string} props.error
 * @param {string} props.placeholder
 * @param {string} props.className
 */
const Select = ({
    label,
    options = [],
    error,
    placeholder = 'Select an option',
    className = '',
    ...props
}) => {
    const id = useId();

    return (
        <div className="form-control w-full">
            {label && (
                <label className="label" htmlFor={id}>
                    <span className="label-text font-medium">{label}</span>
                </label>
            )}
            <select
                id={id}
                className={`select select-bordered w-full ${error ? 'select-error' : ''} ${className}`}
                {...props}
            >
                {placeholder && (
                    <option value="" disabled>
                        {placeholder}
                    </option>
                )}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {error && (
                <label className="label">
                    <span className="label-text-alt text-error">{error}</span>
                </label>
            )}
        </div>
    );
};

export default Select;
