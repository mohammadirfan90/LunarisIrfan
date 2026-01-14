/**
 * Badge component using DaisyUI
 * @param {Object} props
 * @param {'default'|'success'|'warning'|'error'|'info'|'primary'} props.variant
 * @param {'sm'|'md'|'lg'} props.size
 * @param {string} props.className
 * @param {React.ReactNode} props.children
 */
const Badge = ({
    variant = 'default',
    size = 'md',
    className = '',
    children,
    ...props
}) => {
    const variantClasses = {
        default: 'badge-ghost',
        success: 'badge-success',
        warning: 'badge-warning',
        error: 'badge-error',
        info: 'badge-info',
        primary: 'badge-primary'
    };

    const sizeClasses = {
        sm: 'badge-sm',
        md: 'badge-md',
        lg: 'badge-lg'
    };

    return (
        <span
            className={`badge ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
            {...props}
        >
            {children}
        </span>
    );
};

export default Badge;
