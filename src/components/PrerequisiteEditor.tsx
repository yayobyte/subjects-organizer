import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, X, Search } from 'lucide-react';
import { useSubjects } from '../contexts/SubjectContext';
import type { Subject } from '../types';

interface PrerequisiteEditorProps {
    subject: Subject;
}

export const PrerequisiteEditor = ({ subject }: PrerequisiteEditorProps) => {
    const { subjects, updatePrerequisites } = useSubjects();
    const [isAdding, setIsAdding] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPrereqs, setSelectedPrereqs] = useState<string[]>(subject.prerequisites || []);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const buttonRef = useRef<HTMLButtonElement>(null);
    const searchRef = useRef<HTMLDivElement>(null);

    // Get current semester number
    const currentSemesterNum = parseInt(subject.semester.replace('Semestre ', ''));

    // Filter subjects from current or previous semesters (excluding the current subject)
    const availableSubjects = subjects.filter(s => {
        const subjectSemesterNum = parseInt(s.semester.replace('Semestre ', ''));
        return (
            s.id !== subject.id && // Not the current subject
            subjectSemesterNum <= currentSemesterNum && // Current or previous semester
            !selectedPrereqs.includes(s.id) // Not already selected
        );
    });

    // Filter by search term
    const filteredSubjects = availableSubjects.filter(s => {
        const searchLower = searchTerm.toLowerCase();
        return (
            s.id.toLowerCase().includes(searchLower) ||
            s.name.toLowerCase().includes(searchLower)
        );
    });

    // Update dropdown position when opening
    useEffect(() => {
        if (isAdding && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + 4, // No window.scrollY needed for fixed positioning
                left: rect.left
            });
        }
    }, [isAdding]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node) &&
                buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
                setIsAdding(false);
                setSearchTerm('');
            }
        };

        if (isAdding) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [isAdding]);

    const handleAddPrerequisite = (prereqId: string) => {
        const newPrereqs = [...selectedPrereqs, prereqId];
        setSelectedPrereqs(newPrereqs);
        updatePrerequisites(subject.id, newPrereqs);
        setSearchTerm('');
        setIsAdding(false);
    };

    const handleRemovePrerequisite = (prereqId: string) => {
        const newPrereqs = selectedPrereqs.filter(id => id !== prereqId);
        setSelectedPrereqs(newPrereqs);
        updatePrerequisites(subject.id, newPrereqs);
    };

    const getSubjectById = (id: string) => subjects.find(s => s.id === id);

    return (
        <div className="mt-2 space-y-1">
            {/* Display existing prerequisites */}
            {selectedPrereqs.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {selectedPrereqs.map(prereqId => {
                        const prereq = getSubjectById(prereqId);
                        return (
                            <div
                                key={prereqId}
                                className="inset inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] rounded-xs text-fg"
                            >
                                <span className="font-mono font-bold text-fg-soft">{prereqId}</span>
                                {prereq && (
                                    <span className="text-fg-muted max-w-[120px] truncate">
                                        {prereq.name}
                                    </span>
                                )}
                                <button
                                    onClick={() => handleRemovePrerequisite(prereqId)}
                                    className="ml-0.5 text-fg-muted hover:text-st-locked"
                                    aria-label={`Remove prerequisite ${prereqId}`}
                                    title="Remove prerequisite"
                                >
                                    <X size={12} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add prerequisite button/dropdown */}
            <div>
                <button
                    ref={buttonRef}
                    onClick={() => setIsAdding(true)}
                    className="inline-flex items-center gap-1 px-1 py-1 label-ui text-[10px] text-fg-soft hover:text-fg rounded-xs transition-colors"
                    title="Add prerequisite"
                >
                    <Plus size={12} />
                    <span>Prerequisite</span>
                </button>

                {/* Portal dropdown - renders outside of normal DOM hierarchy */}
                {isAdding && createPortal(
                    <div
                        ref={searchRef}
                        className="plate-raised fixed w-72 overflow-hidden font-sans text-fg"
                        style={{
                            top: `${dropdownPosition.top}px`,
                            left: `${dropdownPosition.left}px`,
                            zIndex: 9999
                        }}
                    >
                        {/* Search input */}
                        <div className="label-bar label-ui">Add prerequisite</div>
                        <div className="p-2 border-b border-edge">
                            <div className="relative">
                                <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-fg-muted" size={14} />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search by code or name..."
                                    autoFocus
                                    className="inset w-full pl-7 pr-2 py-1.5 text-xs rounded-xs text-fg placeholder:text-fg-muted"
                                />
                            </div>
                        </div>

                        {/* Subject list */}
                        <div className="max-h-64 overflow-y-auto">
                            {filteredSubjects.length === 0 ? (
                                <div className="p-4 text-xs text-center text-fg-muted">
                                    {searchTerm ? 'No subjects found' : 'No available prerequisites'}
                                </div>
                            ) : (
                                <div className="py-1">
                                    {filteredSubjects.map(s => (
                                        <button
                                            key={s.id}
                                            onClick={() => handleAddPrerequisite(s.id)}
                                            className="w-full px-3 py-1.5 text-left hover:bg-bar transition-colors"
                                        >
                                            <div className="flex items-start gap-2">
                                                <span className="font-mono text-[11px] font-bold text-fg-soft min-w-[60px]">
                                                    {s.id}
                                                </span>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-xs font-bold text-fg truncate">
                                                        {s.name}
                                                    </div>
                                                    <div className="text-[10px] text-fg-muted">
                                                        {s.semester}
                                                    </div>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-2 border-t border-edge text-[10px] text-fg-muted">
                            Shows subjects from {subject.semester} and earlier
                        </div>
                    </div>,
                    document.body
                )}
            </div>
        </div>
    );
};
