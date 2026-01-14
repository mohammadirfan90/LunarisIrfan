/**
 * Reusable Card component using DaisyUI
 * @param {Object} props
 * @param {boolean} props.compact
 * @param {boolean} props.bordered
 * @param {string} props.className
 * @param {React.ReactNode} props.children
 */
const Card = ({
    compact = false,
    bordered = true,
    className = '',
    children,
    ...props
}) => {
    return (
        <div
            className={`card bg-base-100 ${bordered ? 'border border-base-300' : ''} ${compact ? 'card-compact' : ''} shadow-sm ${className}`}
            {...props}
        >
            {children}
        </div>
    );
};

export const CardBody = ({ className = '', children }) => (
    <div className={`card-body ${className}`}>{children}</div>
);

export const CardTitle = ({ className = '', children }) => (
    <h3 className={`card-title text-base font-semibold ${className}`}>{children}</h3>
);

export const CardActions = ({ className = '', children }) => (
    <div className={`card-actions justify-end ${className}`}>{children}</div>
);

export default Card;
