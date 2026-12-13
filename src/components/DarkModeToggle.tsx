import { Moon, Sun } from 'lucide-react';
import { useConfig } from '../contexts/ConfigContext';

export const DarkModeToggle = () => {
    const { config, updateDarkMode } = useConfig();

    const toggleDarkMode = async () => {
        await updateDarkMode(!config.darkMode);
    };

    return (
        <button
            onClick={toggleDarkMode}
            title={config.darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="slab-icon"
            aria-label="Toggle dark mode"
        >
            {config.darkMode ? (
                <Sun size={18} />
            ) : (
                <Moon size={18} />
            )}
        </button>
    );
};
