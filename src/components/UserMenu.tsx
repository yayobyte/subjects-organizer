import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleUser, Download, LogOut, RotateCcw, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSubjects } from '../contexts/SubjectContext';
import { ConfirmDialog } from './ConfirmDialog';
import type { StudentData } from '../types';

const itemClass =
    'w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-left text-fg hover:bg-bar focus-visible:bg-bar focus-visible:outline-none transition-colors';

export const UserMenu = () => {
    const { user, signOut } = useAuth();
    const { exportData, importData, resetData } = useSubjects();
    const [isOpen, setIsOpen] = useState(false);
    const [showResetDialog, setShowResetDialog] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Close on outside click or Escape
    useEffect(() => {
        if (!isOpen) return;

        const handleClick = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsOpen(false);
        };

        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, [isOpen]);

    const handleExport = () => {
        exportData();
        setIsOpen(false);
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = ''; // allow re-selecting the same file later
        if (!file) return;

        try {
            const parsed = JSON.parse(await file.text()) as StudentData;
            importData(parsed);
        } catch {
            alert('Could not read that file. Please choose a curriculum JSON file exported from this app.');
        }
        setIsOpen(false);
    };

    const handleResetClick = () => {
        setIsOpen(false);
        setShowResetDialog(true);
    };

    const handleSignOut = async () => {
        setIsOpen(false);
        await signOut();
    };

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setIsOpen(open => !open)}
                title="Account menu"
                aria-label="Account menu"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                className="slab-icon"
            >
                <CircleUser size={18} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="plate-raised rounded-md absolute right-0 mt-2 w-64 overflow-hidden z-[60] shadow-[var(--shadow-2)]"
                    >
                        {user?.email && (
                            <div className="label-bar">
                                <p className="label-ui text-fg-soft">Signed in as</p>
                                <p className="text-xs font-bold text-fg truncate mt-0.5">{user.email}</p>
                            </div>
                        )}

                        <div className="py-1">
                            <button role="menuitem" onClick={handleExport} className={itemClass}>
                                <Download size={16} /> Export data
                            </button>
                            <button role="menuitem" onClick={handleImportClick} className={itemClass}>
                                <Upload size={16} /> Import data
                            </button>
                            <button role="menuitem" onClick={handleResetClick} className={itemClass}>
                                <RotateCcw size={16} /> Reset to default curriculum
                            </button>
                        </div>

                        <div className="py-1 dotted-rule">
                            <button
                                role="menuitem"
                                onClick={handleSignOut}
                                className={`${itemClass} !text-st-locked`}
                            >
                                <LogOut size={16} /> Sign out
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileSelected}
                className="hidden"
            />

            <ConfirmDialog
                isOpen={showResetDialog}
                onClose={() => setShowResetDialog(false)}
                onConfirm={() => { void resetData(); }}
                title="Reset curriculum"
                message="This deletes all your subjects, grades and progress and restores the default curriculum. Export your data first if you want a backup. This cannot be undone."
                confirmText="Reset"
                cancelText="Cancel"
            />
        </div>
    );
};
