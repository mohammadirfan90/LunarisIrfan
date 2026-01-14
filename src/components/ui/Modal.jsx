import { useEffect, useRef } from 'react';

/**
 * Accessible Modal component using DaisyUI
 * @param {Object} props
 * @param {boolean} props.open
 * @param {Function} props.onClose
 * @param {string} props.title
 * @param {string} props.size - 'sm' | 'md' | 'lg'
 * @param {React.ReactNode} props.children
 */
const Modal = ({
    open,
    onClose,
    title,
    size = 'md',
    children
}) => {
    const modalRef = useRef(null);

    useEffect(() => {
        if (open) {
            modalRef.current?.showModal();
        } else {
            modalRef.current?.close();
        }
    }, [open]);

    const sizeClasses = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-2xl'
    };

    return (
        <dialog
            ref={modalRef}
            className="modal modal-bottom sm:modal-middle"
            onClose={onClose}
        >
            <div className={`modal-box ${sizeClasses[size]}`}>
                <form method="dialog">
                    <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
                </form>
                <h3 className="font-bold text-lg mb-4">{title}</h3>
                {children}
            </div>
            <form method="dialog" className="modal-backdrop">
                <button>close</button>
            </form>
        </dialog>
    );
};

export default Modal;
