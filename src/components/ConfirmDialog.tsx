import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
}

export const ConfirmDialog = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Delete',
    cancelText = 'Cancel'
}: ConfirmDialogProps) => {
    const handleConfirm = () => {
        onConfirm();
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-ink/40 z-[100]"
                    />

                    {/* Dialog */}
                    <div className="fixed inset-0 flex items-center justify-center z-[101] p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            role="alertdialog"
                            aria-modal="true"
                            aria-label={title}
                            className="plate-raised rounded-md max-w-md w-full overflow-hidden shadow-[var(--shadow-2)]"
                        >
                            {/* Header */}
                            <div className="label-bar flex items-center justify-between">
                                <h3 className="text-base font-medium flex items-center gap-2 text-fg">
                                    <AlertTriangle size={16} className="text-st-locked" />
                                    {title}
                                </h3>
                                <button
                                    onClick={onClose}
                                    className="slab-icon !w-8 !h-8"
                                    aria-label="Close"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                            <p className="px-4 py-4 text-sm text-fg">
                                {message}
                            </p>

                            {/* Actions */}
                            <div className="dotted-rule" />
                            <div className="flex justify-end gap-2 px-4 py-3">
                                <button onClick={onClose} className="btn btn-carbon" autoFocus>
                                    {cancelText}
                                </button>
                                <button onClick={handleConfirm} className="btn btn-alert">
                                    {confirmText}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
};
