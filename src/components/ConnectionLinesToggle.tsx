import { GitBranch } from 'lucide-react';
import { useConfig } from '../contexts/ConfigContext';

export const ConnectionLinesToggle = () => {
    const { config, updateShowPrerequisiteLines } = useConfig();

    const toggleLines = async () => {
        await updateShowPrerequisiteLines(!config.showPrerequisiteLines);
    };

    return (
        <button
            onClick={toggleLines}
            title={config.showPrerequisiteLines ? 'Hide Prerequisite Lines' : 'Show Prerequisite Lines'}
            className="slab-icon"
            aria-label="Toggle prerequisite connection lines"
            aria-pressed={config.showPrerequisiteLines}
        >
            <GitBranch size={18} />
        </button>
    );
};
