import { useId } from 'react';

/**
 * Reusable Input component using DaisyUI
 * @param {Object} props
 * @param {string} props.label
 * @param {string} props.error
 * @param {string} props.helper
 * @param {string} props.type
 * @param {string} props.className
 */
const Input = ({
    label,
    error,
    helper,
    type = 'text',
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
            <input
                id={id}
                type={type}
                className={`input input-bordered w-full ${error ? 'input-error' : ''} ${className}`}
                {...props}
            />
            {(error || helper) && (
                <label className="label">
                    <span className={`label-text-alt ${error ? 'text-error' : 'text-base-content/60'}`}>
                        {error || helper}
                    </span>
                </label>
            )}
        </div>
    );
};

export default Input;
