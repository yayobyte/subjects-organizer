import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleUser, Download, LogOut, RotateCcw, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSubjects } from '../contexts/SubjectContext';
import { ConfirmDialog } from './ConfirmDialog';
import type { StudentData } from '../types';

const itemClass =
    'w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors';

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
                className="p-2 text-slate-500 hover:text-crimson-violet-600 dark:text-slate-400 dark:hover:text-crimson-violet-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200"
            >
                <CircleUser size={20} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl z-[60]"
                    >
                        {user?.email && (
                            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                                <p className="text-xs text-slate-500 dark:text-slate-400">Signed in as</p>
                                <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{user.email}</p>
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

                        <div className="py-1 border-t border-slate-200 dark:border-slate-800">
                            <button
                                role="menuitem"
                                onClick={handleSignOut}
                                className={`${itemClass} text-red-600 dark:text-red-400`}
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
