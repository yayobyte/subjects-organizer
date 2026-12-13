import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Check, Circle, BookOpen, Star, Lock, GripVertical, Edit2, Trash2 } from 'lucide-react';
import type { Subject } from '../types';
import { useSubjects } from '../contexts/SubjectContext';
import { useConfig } from '../contexts/ConfigContext';
import { cn } from '../lib/utils';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ConfirmDialog } from './ConfirmDialog';
import { PrerequisiteEditor } from './PrerequisiteEditor';

interface SubjectCardProps {
    subject: Subject;
}

export const SubjectCard = ({ subject }: SubjectCardProps) => {
    const { toggleSubjectStatus, subjects, updateSubjectGrade, updateSubjectCredits, updateSubjectName, deleteSubject, setHoveredSubjectId } = useSubjects();
    const { config } = useConfig();
    const isCompact = config.showPrerequisiteLines;

    const [isEditingGrade, setIsEditingGrade] = useState(false);
    const [gradeValue, setGradeValue] = useState(subject.grade?.toString() || '');
    const [isEditingCredits, setIsEditingCredits] = useState(false);
    const [creditsValue, setCreditsValue] = useState(subject.credits.toString());
    const [showCustomCredits, setShowCustomCredits] = useState(false);
    const [isEditingName, setIsEditingName] = useState(false);
    const [nameValue, setNameValue] = useState(subject.name);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const creditsPopoverRef = useRef<HTMLDivElement>(null);

    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: subject.id,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : undefined,
    };

    // Check prerequisites
    const missingPrereqs = (subject.prerequisites || [])
        .map(pId => subjects.find(s => s.id === pId))
        .filter(p => p && p.status !== 'completed');

    const isLocked = missingPrereqs.length > 0;
    const isCompleted = subject.status === 'completed';
    const isInProgress = subject.status === 'in-progress';
    const isReady = subject.status === 'missing' && !isLocked; // prerequisites met
    const isLockedMissing = subject.status === 'missing' && isLocked; // prerequisites not met

    const handleCheckboxClick = () => {
        if (!isLocked || isCompleted) {
            toggleSubjectStatus(subject.id);
        }
    };

    const handleGradeSubmit = () => {
        if (gradeValue.trim()) {
            // Try to parse as number, otherwise save as string
            const numGrade = parseFloat(gradeValue);
            updateSubjectGrade(subject.id, isNaN(numGrade) ? gradeValue.trim() : numGrade);
        }
        setIsEditingGrade(false);
    };

    const handleGradeKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleGradeSubmit();
        } else if (e.key === 'Escape') {
            setGradeValue(subject.grade?.toString() || '');
            setIsEditingGrade(false);
        }
    };

    const handleCreditsSubmit = () => {
        const credits = parseInt(creditsValue);
        if (!isNaN(credits) && credits >= 0 && credits <= 12) {
            updateSubjectCredits(subject.id, credits);
        } else {
            setCreditsValue(subject.credits.toString());
        }
        setIsEditingCredits(false);
        setShowCustomCredits(false);
    };

    const handleCreditsKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleCreditsSubmit();
        } else if (e.key === 'Escape') {
            setCreditsValue(subject.credits.toString());
            setIsEditingCredits(false);
            setShowCustomCredits(false);
        }
    };

    const handleQuickCreditsSelect = (credits: number) => {
        updateSubjectCredits(subject.id, credits);
        setIsEditingCredits(false);
        setShowCustomCredits(false);
    };

    const handleNameSubmit = () => {
        if (nameValue.trim()) {
            updateSubjectName(subject.id, nameValue.trim());
        } else {
            setNameValue(subject.name);
        }
        setIsEditingName(false);
    };

    const handleNameKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleNameSubmit();
        } else if (e.key === 'Escape') {
            setNameValue(subject.name);
            setIsEditingName(false);
        }
    };

    const handleDelete = () => {
        deleteSubject(subject.id);
    };

    // Close credits popover when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (isEditingCredits && creditsPopoverRef.current && !creditsPopoverRef.current.contains(event.target as Node)) {
                setIsEditingCredits(false);
                setShowCustomCredits(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isEditingCredits]);

    const status = isCompleted ? STATUS.done
        : isInProgress ? STATUS.progress
            : isReady ? STATUS.ready
                : isLockedMissing ? STATUS.locked
                    : STATUS.other;

    return (
        <>
            <ConfirmDialog
                isOpen={showDeleteDialog}
                onClose={() => setShowDeleteDialog(false)}
                onConfirm={handleDelete}
                title="Delete Subject"
                message={`Are you sure you want to delete "${subject.name}" (${subject.id})? This action cannot be undone.`}
                confirmText="Delete"
                cancelText="Cancel"
            />

            <motion.div
                ref={setNodeRef}
                data-subject-id={subject.id}
                onMouseEnter={() => setHoveredSubjectId(subject.id)}
                onMouseLeave={() => setHoveredSubjectId(null)}
                style={{
                    ...style,
                    position: 'relative',
                    zIndex: isDragging ? 50 : 'auto',
                }}
                className={cn(
                    "plate-raised group rounded-sm border-l-4 px-3 py-2 w-full flex flex-col transition-[transform,box-shadow] duration-150",
                    status.edge,
                    isCompact ? "h-20 justify-center" : "min-h-32",
                    isDragging
                        ? "-translate-y-0.5 shadow-[inset_0_1px_0_var(--plate-hi),3px_3px_0_var(--plate-lo)] outline-2 outline-amber"
                        : "hover:shadow-[inset_0_2px_0_var(--plate-hi),0_2px_0_var(--plate-lo)]"
                )}
            >
                <div className={cn("flex gap-3 h-full", isCompact ? "items-center" : "items-start")}>
                    {/* Status toggle: round control, 22px disc inside a 32px hit area */}
                    <button
                        type="button"
                        onClick={handleCheckboxClick}
                        disabled={isLocked && !isCompleted}
                        aria-label={`Status: ${status.label}. ${isLocked && !isCompleted ? 'Locked until prerequisites are completed' : 'Click to change'}`}
                        title={isLocked && !isCompleted ? 'Locked: complete the prerequisites first' : 'Change status'}
                        className="flex-shrink-0 w-8 h-8 -m-1 flex items-center justify-center rounded-full disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-amber"
                    >
                        <span className={cn(
                            "w-[22px] h-[22px] rounded-full flex items-center justify-center border border-carbon/60 shadow-[inset_0_1px_0_rgb(255_255_255/0.45)]",
                            status.disc
                        )}>
                            {isCompleted ? <Check size={13} strokeWidth={3} /> : isLockedMissing ? <Lock size={11} strokeWidth={2.5} /> : <Circle size={11} strokeWidth={2.5} />}
                        </span>
                    </button>

                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center gap-2">
                            {isEditingName ? (
                                <input
                                    type="text"
                                    value={nameValue}
                                    onChange={(e) => setNameValue(e.target.value)}
                                    onBlur={handleNameSubmit}
                                    onKeyDown={handleNameKeyDown}
                                    autoFocus
                                    className="inset rounded-xs px-1 py-0.5 text-[13px] font-bold text-fg flex-1 min-w-0"
                                />
                            ) : (
                                <h4
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (!isCompact) setIsEditingName(true);
                                    }}
                                    className={cn(
                                        "text-[13px] font-bold leading-tight flex-1 truncate text-fg",
                                        !isCompact && "cursor-pointer hover:text-fg-soft"
                                    )}
                                    title={subject.name}
                                >
                                    {subject.name}
                                    {!isCompact && <Edit2 size={10} className="inline-block ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />}
                                </h4>
                            )}

                            {!isCompact && (
                                <span className="text-[11px] font-mono text-fg-muted flex-shrink-0">
                                    {subject.id}
                                </span>
                            )}
                        </div>

                        <p className={cn("label-ui mt-1 text-[10px]", status.text)}>
                            {status.label}
                            {isLockedMissing && !isCompact && (
                                <span
                                    className="normal-case tracking-normal font-normal text-fg-muted ml-1"
                                    title={`Missing: ${missingPrereqs.map(p => p?.name).join(', ')}`}
                                >
                                    · needs {missingPrereqs.length}
                                </span>
                            )}
                        </p>

                        {!isCompact && (
                            <>
                                {/* Credits and grade */}
                                <div className="flex items-center gap-2 mt-2 relative">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsEditingCredits(!isEditingCredits);
                                            setShowCustomCredits(false);
                                        }}
                                        className="inset rounded-xs text-[11px] font-bold text-fg-soft px-1.5 py-0.5 flex items-center gap-1 hover:text-fg cursor-pointer group/cr"
                                        title="Edit credits"
                                    >
                                        <BookOpen size={10} />
                                        {subject.credits} Cr
                                        <Edit2 size={8} className="opacity-0 group-hover/cr:opacity-100 transition-opacity" />
                                    </button>

                                    {isEditingCredits && (
                                        <div
                                            ref={creditsPopoverRef}
                                            className="absolute bottom-full left-0 mb-1 z-50"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <div className="plate rounded-sm overflow-hidden">
                                                <div className="label-bar label-ui">Credits</div>
                                                <div className="p-2">
                                                    {!showCustomCredits ? (
                                                        <div className="flex flex-col gap-1">
                                                            <div className="flex gap-1">
                                                                {[0, 1, 2, 3, 4, 5, 6].map(num => (
                                                                    <button
                                                                        key={num}
                                                                        onClick={() => handleQuickCreditsSelect(num)}
                                                                        className={cn(
                                                                            "btn min-w-[32px] px-2 py-1.5",
                                                                            subject.credits === num ? "btn-amber" : "bg-well text-fg border-edge"
                                                                        )}
                                                                    >
                                                                        {num}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                            <button
                                                                onClick={() => {
                                                                    setShowCustomCredits(true);
                                                                    setCreditsValue(subject.credits > 6 ? subject.credits.toString() : '7');
                                                                }}
                                                                className="btn bg-well text-fg border-edge py-1"
                                                                title="Enter custom value (7-12)"
                                                            >
                                                                More (7-12)
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col gap-1">
                                                            <input
                                                                type="number"
                                                                min="7"
                                                                max="12"
                                                                value={creditsValue}
                                                                onChange={(e) => setCreditsValue(e.target.value)}
                                                                onBlur={handleCreditsSubmit}
                                                                onKeyDown={handleCreditsKeyDown}
                                                                autoFocus
                                                                placeholder="7-12"
                                                                className="inset rounded-xs text-xs text-fg px-2 py-1.5 w-full"
                                                            />
                                                            <button
                                                                onClick={() => setShowCustomCredits(false)}
                                                                className="label-ui text-fg-soft hover:text-fg py-1"
                                                            >
                                                                ← Back
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {isCompleted && (
                                        isEditingGrade ? (
                                            <input
                                                type="text"
                                                value={gradeValue}
                                                onChange={(e) => setGradeValue(e.target.value)}
                                                onBlur={handleGradeSubmit}
                                                onKeyDown={handleGradeKeyDown}
                                                placeholder="Grade"
                                                autoFocus
                                                className="inset rounded-xs text-[11px] font-bold text-fg px-1.5 py-0.5 w-16"
                                            />
                                        ) : (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setIsEditingGrade(true);
                                                }}
                                                className="rounded-xs text-[11px] font-bold px-1.5 py-0.5 flex items-center gap-1 cursor-pointer group/gr bg-st-done text-white border border-carbon/40 shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] hover:brightness-110"
                                                title="Edit grade"
                                            >
                                                <Star size={10} />
                                                {subject.grade || 'Add grade'}
                                                <Edit2 size={8} className="opacity-0 group-hover/gr:opacity-100 transition-opacity" />
                                            </button>
                                        )
                                    )}

                                    {/* Actions */}
                                    <div className="ml-auto flex items-center gap-0.5">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setShowDeleteDialog(true);
                                            }}
                                            className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer text-fg-muted p-1.5 hover:text-alert rounded-xs transition-opacity"
                                            title="Delete subject"
                                            aria-label={`Delete ${subject.name}`}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                        <button
                                            {...listeners}
                                            {...attributes}
                                            type="button"
                                            className="opacity-50 group-hover:opacity-100 cursor-grab active:cursor-grabbing text-fg-muted p-1.5 hover:text-fg rounded-xs transition-opacity"
                                            title="Drag to reorder"
                                        >
                                            <GripVertical size={16} />
                                        </button>
                                    </div>
                                </div>

                                <div className="dotted-rule mt-2" />
                                <PrerequisiteEditor subject={subject} />
                            </>
                        )}
                    </div>
                </div>
            </motion.div>
        </>
    );
};

const STATUS = {
    done: { label: 'Completed', edge: 'border-l-st-done', disc: 'bg-st-done text-white', text: 'text-st-done' },
    progress: { label: 'In progress', edge: 'border-l-st-progress', disc: 'bg-st-progress text-white', text: 'text-st-progress dark:text-sky' },
    ready: { label: 'Available', edge: 'border-l-st-ready', disc: 'bg-st-ready text-carbon', text: 'text-nav-gold' },
    locked: { label: 'Locked', edge: 'border-l-st-locked', disc: 'bg-well text-st-locked', text: 'text-st-locked' },
    other: { label: 'Not started', edge: 'border-l-edge', disc: 'bg-well text-fg-muted', text: 'text-fg-muted' },
} as const;
