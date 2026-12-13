import { useMemo } from 'react';
import { useSubjects } from '../contexts/SubjectContext';
import { useConfig } from '../contexts/ConfigContext';
import { SubjectCard } from './SubjectCard';
import { getSortedSemesters } from '../data';
import { StatsOverview } from './StatsDashboard';
import { PrerequisiteLines } from './PrerequisiteLines';
import { motion } from 'framer-motion';
import { DndContext, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { AddSubjectButton } from './AddSubjectButton';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

export const SemesterListView = () => {
    const { subjects, reorderSubjectsInSemester } = useSubjects();
    const { config } = useConfig();
    const firstName = config.studentName.trim().split(' ')[0];

    const sensors = useSensors(
        useSensor(MouseSensor, {
            activationConstraint: {
                distance: 10,
            },
        }),
        useSensor(TouchSensor)
    );

    const semesters = useMemo(() => getSortedSemesters(), []);

    const groupedSubjects = useMemo(() => {
        const groups: Record<string, typeof subjects> = {};
        semesters.forEach(sem => {
            groups[sem] = subjects
                .filter(s => s.semester === sem)
                .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
        });
        return groups;
    }, [subjects, semesters]);

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over) return;

        const draggedSubjectId = active.id as string;
        const currentSubject = subjects.find(s => s.id === draggedSubjectId);
        if (!currentSubject) return;

        // Only handle within-semester reorder
        const targetSubject = subjects.find(s => s.id === over.id);

        if (targetSubject && currentSubject.semester === targetSubject.semester && active.id !== over.id) {
            const semesterSubjects = subjects
                .filter(s => s.semester === currentSubject.semester)
                .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));

            const oldIndex = semesterSubjects.findIndex(s => s.id === active.id);
            const newIndex = semesterSubjects.findIndex(s => s.id === over.id);

            if (oldIndex !== newIndex) {
                const reordered = arrayMove(semesterSubjects, oldIndex, newIndex);
                reorderSubjectsInSemester(currentSubject.semester, reordered.map(s => s.id));
            }
        }
    };

    return (
        <div className="pb-20">
            <header className="plate chamfer mb-6 bg-lavender dark:bg-carbon-hi px-5 py-4 sm:px-6 sm:py-5">
                <p className="label-ui text-chrome-indigo dark:text-sky">Academic roadmap</p>
                <h1 className="display-outline text-3xl sm:text-4xl mt-1 leading-none">
                    Welcome back, {firstName || 'student'}!
                </h1>
                <p className="mt-2 text-sm font-bold text-carbon dark:text-sky">
                    Track every course, prerequisite and grade on your way to graduation.
                </p>
            </header>

            <div className="mb-6">
                <StatsOverview />
            </div>

            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                <div className="relative semester-scroll-container flex gap-4 overflow-x-auto pb-4">
                    <PrerequisiteLines />
                    {semesters.map((semester, index) => {
                        const semesterSubjects = groupedSubjects[semester] || [];
                        const isCompleted = semesterSubjects.length > 0 && semesterSubjects.every(s => s.status === 'completed');
                        const credits = semesterSubjects.reduce((acc, s) => acc + s.credits, 0);

                        return (
                            <motion.section
                                key={semester}
                                initial={{ opacity: 0, x: 12 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.04 }}
                                className={cn(
                                    "plate flex-shrink-0 w-80 flex flex-col",
                                    isCompleted && "border-t-4 border-t-st-done"
                                )}
                                style={{ overflow: 'visible' }}
                            >
                                <div className="label-bar flex items-center justify-between">
                                    <h2 className="label-ui flex items-center gap-1.5">
                                        {isCompleted && <CheckCircle2 size={13} className="text-st-done" />}
                                        {semester}
                                    </h2>
                                    <span className="label-ui text-fg-soft">{credits} Cr</span>
                                </div>

                                <SortableContext
                                    items={semesterSubjects.map(s => s.id)}
                                    strategy={verticalListSortingStrategy}
                                >
                                    <div className="flex flex-col gap-2 min-h-[200px] p-2" style={{ overflow: 'visible' }}>
                                        {semesterSubjects.map(subject => (
                                            <SubjectCard key={subject.id} subject={subject} />
                                        ))}
                                        {semesterSubjects.length === 0 && (
                                            <div className="flex-1 py-8 border border-dotted border-muted-indigo rounded-xs flex items-center justify-center label-ui text-fg-muted">
                                                No subjects yet
                                            </div>
                                        )}
                                    </div>
                                </SortableContext>
                                <div className="px-2 pb-2">
                                    <AddSubjectButton semester={semester} />
                                </div>
                            </motion.section>
                        );
                    })}
                </div>
            </DndContext>
        </div>
    );
};
