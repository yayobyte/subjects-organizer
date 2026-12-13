import type { ReactNode } from 'react';
import { useSubjects } from '../contexts/SubjectContext';
import { Trophy, Book, Zap, TrendingUp, Clock } from 'lucide-react';
import { cn } from '../lib/utils';

export const StatsOverview = () => {
    const { subjects } = useSubjects();

    const completed = subjects.filter(s => s.status === 'completed');
    const inProgress = subjects.filter(s => s.status === 'in-progress');
    const totalCredits = subjects.reduce((acc, s) => acc + s.credits, 0);
    const completedCredits = completed.reduce((acc, s) => acc + s.credits, 0);
    const inProgressCredits = inProgress.reduce((acc, s) => acc + s.credits, 0);
    const progress = totalCredits > 0 ? Math.round((completedCredits / totalCredits) * 100) : 0;

    // Calculate Average Grade
    const grades = completed
        .map(s => s.grade)
        .filter((g): g is number => typeof g === 'number');

    const average = grades.length > 0
        ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1)
        : '-';

    return (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <StatCard
                label="Progress"
                value={`${progress}%`}
                subtext={`${completedCredits}/${totalCredits} Credits`}
                icon={<TrendingUp size={14} />}
                valueClass="text-st-done"
                meter={progress}
            />
            <StatCard
                label="In Progress"
                value={inProgress.length.toString()}
                subtext={`${inProgressCredits} Credits`}
                icon={<Clock size={14} />}
                valueClass="text-st-progress"
            />
            <StatCard
                label="Average Grade"
                value={average}
                subtext="Cumulative GPA"
                icon={<Trophy size={14} />}
            />
            <StatCard
                label="Completed"
                value={completed.length.toString()}
                subtext="Total Subjects"
                icon={<Book size={14} />}
            />
            <StatCard
                label="Remaining"
                value={(subjects.length - completed.length).toString()}
                subtext="To Graduate"
                icon={<Zap size={14} />}
            />
        </div>
    );
};

interface StatCardProps {
    label: string;
    value: string;
    subtext: string;
    icon: ReactNode;
    valueClass?: string;
    meter?: number;
}

const StatCard = ({ label, value, subtext, icon, valueClass, meter }: StatCardProps) => (
    <div className="plate-raised rounded-md overflow-hidden flex flex-col">
        <div className="label-bar flex items-center justify-between">
            <p className="label-ui">{label}</p>
            <span className="text-fg-soft">{icon}</span>
        </div>
        <div className="px-3 py-2">
            <p className={cn("text-[32px] font-light tracking-[-0.64px] leading-none tabular-nums text-fg", valueClass)}>{value}</p>
            <p className="text-[11px] text-fg-muted mt-1">{subtext}</p>
            {meter !== undefined && (
                <div className="h-1.5 mt-3 rounded-xs overflow-hidden bg-edge-soft" role="meter" aria-valuenow={meter} aria-valuemin={0} aria-valuemax={100} aria-label="Credits completed">
                    <div className="h-full bg-st-done" style={{ width: `${meter}%` }} />
                </div>
            )}
        </div>
    </div>
);
