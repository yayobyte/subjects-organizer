import { useState } from 'react';
import { Plus, X, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSubjects } from '../contexts/SubjectContext';
import type { Subject } from '../types';

interface AddSubjectButtonProps {
    semester: string;
}

export const AddSubjectButton = ({ semester }: AddSubjectButtonProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [formData, setFormData] = useState({
        id: '',
        name: '',
    });
    const { addSubject, subjects } = useSubjects();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const id = formData.id.trim();
        const name = formData.name.trim();

        if (!id || !name) {
            return;
        }

        // Check if ID already exists
        const exists = subjects.some(s => s.id.toLowerCase() === id.toLowerCase());
        if (exists) {
            alert(`Subject with ID "${id}" already exists. Please use a unique course code.`);
            return;
        }

        // Extract credits from last digit of ID
        const lastChar = id.slice(-1);
        const credits = /^\d$/.test(lastChar) ? parseInt(lastChar) : 0;

        const newSubject: Subject = {
            id,
            name,
            semester,
            credits,
            status: 'missing',
            prerequisites: []
        };

        addSubject(newSubject);

        setFormData({ id: '', name: '' });
        setIsOpen(false);
    };

    const handleCancel = () => {
        setFormData({ id: '', name: '' });
        setIsOpen(false);
    };

    return (
        <div className="w-full">
            <AnimatePresence mode="wait">
                {!isOpen ? (
                    <motion.button
                        key="add-button"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        onClick={() => setIsOpen(true)}
                        className="btn btn-amber w-full py-2.5"
                    >
                        <Plus size={14} strokeWidth={3} />
                        Add Subject
                    </motion.button>
                ) : (
                    <motion.form
                        key="add-form"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        onSubmit={handleSubmit}
                        className="plate-raised w-full rounded-sm overflow-hidden"
                    >
                        <div className="label-bar flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <BookOpen size={13} />
                                <h3 className="label-ui">New Subject</h3>
                            </div>
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="text-fg-soft hover:text-fg transition-colors"
                                aria-label="Cancel"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="space-y-3 p-3">
                            <div>
                                <label htmlFor="subject-id" className="block text-xs font-bold text-fg mb-1">
                                    Course Code
                                </label>
                                <input
                                    id="subject-id"
                                    type="text"
                                    value={formData.id}
                                    onChange={(e) => setFormData(prev => ({ ...prev, id: e.target.value }))}
                                    placeholder="e.g., IS105 (last digit = credits)"
                                    className="inset w-full rounded-xs px-2 py-1.5 text-xs text-fg placeholder:text-fg-muted"
                                    autoFocus
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="subject-name" className="block text-xs font-bold text-fg mb-1">
                                    Subject Name
                                </label>
                                <input
                                    id="subject-name"
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                    placeholder="e.g., Introduction to Programming"
                                    className="inset w-full rounded-xs px-2 py-1.5 text-xs text-fg placeholder:text-fg-muted"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 px-3 pb-3">
                            <button type="submit" className="btn btn-signal flex-1">
                                Add Subject
                            </button>
                            <button type="button" onClick={handleCancel} className="btn btn-carbon">
                                Cancel
                            </button>
                        </div>
                    </motion.form>
                )}
            </AnimatePresence>
        </div>
    );
};
