/**
 * Reusable Button component using DaisyUI
 * @param {Object} props
 * @param {'primary'|'secondary'|'ghost'|'error'} props.variant
 * @param {'sm'|'md'|'lg'} props.size
 * @param {boolean} props.disabled
 * @param {boolean} props.loading
 * @param {boolean} props.fullWidth
 * @param {string} props.className
 * @param {React.ReactNode} props.children
 */
const Button = ({
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    fullWidth = false,
    className = '',
    children,
    ...props
}) => {
    const variantClasses = {
        primary: 'btn-primary',
        secondary: 'btn-secondary',
        ghost: 'btn-ghost',
        error: 'btn-error'
    };

    const sizeClasses = {
        sm: 'btn-sm',
        md: 'btn-md',
        lg: 'btn-lg'
    };

    return (
        <button
            className={`btn ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
            disabled={disabled || loading}
            {...props}
        >
            {loading && <span className="loading loading-spinner loading-sm"></span>}
            {children}
        </button>
    );
};

export default Button;
