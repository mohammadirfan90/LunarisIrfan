import Icon from './Icon';
import Button from './Button';

/**
 * Empty state component using Tailwind
 * @param {Object} props
 * @param {string} props.icon
 * @param {string} props.title
 * @param {string} props.description
 * @param {string} props.actionLabel
 * @param {Function} props.onAction
 */
const EmptyState = ({
    icon = 'file-text',
    title,
    description,
    actionLabel,
    onAction
}) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-20 h-20 rounded-full bg-base-200 flex items-center justify-center mb-4">
                <Icon name={icon} size={40} className="text-base-content/40" />
            </div>
            <h3 className="text-lg font-semibold text-base-content mb-2">{title}</h3>
            {description && (
                <p className="text-base-content/60 max-w-xs mb-4">{description}</p>
            )}
            {actionLabel && onAction && (
                <Button onClick={onAction}>{actionLabel}</Button>
            )}
        </div>
    );
};

export default EmptyState;
