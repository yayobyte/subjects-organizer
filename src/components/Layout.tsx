import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import { DarkModeToggle } from './DarkModeToggle';
import { ConnectionLinesToggle } from './ConnectionLinesToggle';
import { StudentNameEditor } from './StudentNameEditor';
import { UserMenu } from './UserMenu';

interface LayoutProps {
    children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
    return (
        <div className="min-h-screen bg-page text-fg font-sans transition-colors duration-200">
            <header className="sticky top-0 z-50 w-full">
                {/* Main navigation */}
                <nav className="slab">
                    <div className="w-full px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="flex items-center justify-center w-8 h-8 rounded-sm bg-accent text-accent-fg">
                                <GraduationCap className="w-[18px] h-[18px]" />
                            </div>
                            <span className="text-[15px] font-medium tracking-tight text-fg">
                                AcademicPath
                            </span>
                        </div>

                        <div className="flex items-center gap-1">
                            <ConnectionLinesToggle />
                            <DarkModeToggle />
                            <UserMenu />
                        </div>
                    </div>
                </nav>

                {/* Student strip */}
                <div className="bg-bar border-b border-edge-soft">
                    <div className="w-full px-3 sm:px-6 h-9 flex items-center justify-between gap-3">
                        <StudentNameEditor />
                        <span className="hidden sm:inline label-ui text-fg-muted">
                            Drag subjects to reorder within a semester
                        </span>
                    </div>
                </div>
            </header>

            <main className="relative w-full px-3 sm:px-6 py-6">
                <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                >
                    {children}
                </motion.div>
            </main>
        </div>
    );
};
