import { useState } from 'react';
import { Edit2, Check, X } from 'lucide-react';
import { useConfig } from '../contexts/ConfigContext';

export const StudentNameEditor = () => {
    const { config, updateStudentName } = useConfig();
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(config.studentName);

    const handleSave = async () => {
        if (editValue.trim() && editValue !== config.studentName) {
            await updateStudentName(editValue.trim());
        }
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditValue(config.studentName);
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSave();
        } else if (e.key === 'Escape') {
            handleCancel();
        }
    };

    if (isEditing) {
        return (
            <div className="flex items-center gap-1">
                <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onBlur={handleSave}
                    autoFocus
                    className="inset rounded-xs px-2 py-0.5 text-xs text-fg w-44"
                    placeholder="Student name"
                />
                <button
                    onClick={handleSave}
                    className="p-1 text-st-done hover:brightness-110"
                    title="Save"
                    aria-label="Save name"
                >
                    <Check size={16} />
                </button>
                <button
                    onClick={handleCancel}
                    className="p-1 text-st-locked hover:brightness-110"
                    title="Cancel"
                    aria-label="Cancel editing"
                >
                    <X size={16} />
                </button>
            </div>
        );
    }

    return (
        <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-1.5 px-1 py-0.5 label-ui text-fg hover:text-fg-soft rounded-xs group min-w-0"
            title="Click to edit student name"
        >
            <span className="text-fg-soft">Student:</span>
            <span className="truncate max-w-40 sm:max-w-none">{config.studentName}</span>
            <Edit2 size={11} className="opacity-50 group-hover:opacity-100 transition-opacity flex-shrink-0" />
        </button>
    );
};
