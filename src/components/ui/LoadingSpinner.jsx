/**
 * Loading spinner component using DaisyUI
 * @param {Object} props
 * @param {'sm'|'md'|'lg'} props.size
 * @param {string} props.className
 */
const LoadingSpinner = ({ size = 'md', className = '' }) => {
    const sizeClasses = {
        sm: 'loading-sm',
        md: 'loading-md',
        lg: 'loading-lg'
    };

    return (
        <span className={`loading loading-spinner ${sizeClasses[size]} text-primary ${className}`}></span>
    );
};

export default LoadingSpinner;
