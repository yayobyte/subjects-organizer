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
                        className="fixed inset-0 bg-carbon/60 z-[100]"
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
                            className="plate rounded-sm max-w-md w-full overflow-hidden shadow-[4px_4px_0_var(--plate-lo)]"
                        >
                            {/* Header */}
                            <div className="slab flex items-center justify-between px-3 py-2">
                                <h3 className="label-ui flex items-center gap-1.5 text-amber">
                                    <AlertTriangle size={13} />
                                    {title}
                                </h3>
                                <button
                                    onClick={onClose}
                                    className="text-sky hover:text-amber transition-colors"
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
