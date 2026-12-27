import { format, formatDistance } from 'date-fns';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import type { Reminder, ReminderSchedule, RecurrenceRule } from '@/types/reminder';
import { getTriggerTime, isValidFutureTime } from '@/utils/reminder-helpers';
import { formatRecurrenceLabel } from '@/utils/recurrence';
import { Clock, Pencil, Repeat2, Trash2 } from 'lucide-react';
import { Progress } from '../ui/progress';
import { Button } from '../ui/button';
import { ReminderItemHeader } from './ReminderItemHeader';
import { ReminderItemEditor } from './ReminderItemEditor';

interface ReminderItemProps {
    reminder: Reminder;
    onDelete: (id: string) => void;
    onEdit: (id: string, updates: ReminderSchedule) => void;
    onError?: (message: string) => void;
}

export const ReminderItem = memo(function ReminderItem({
    reminder,
    onEdit,
    onDelete,
    onError,
}: ReminderItemProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(Date.now());
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');

    // Memoize computed values
    const triggerTime = useMemo(() => getTriggerTime(reminder), [reminder]);
    const isPast = useMemo(() => triggerTime < currentTime, [triggerTime, currentTime]);
    const isSnoozed = useMemo(() => !!reminder.snoozedUntil, [reminder.snoozedUntil]);

    // Initialize date and time inputs from trigger time
    useEffect(() => {
        setDate(format(new Date(triggerTime), 'yyyy-MM-dd'));
        setTime(format(new Date(triggerTime), 'HH:mm'));
    }, [triggerTime]);

    // Calculate progress percentage (0-100)
    useEffect(() => {
        const calculateProgress = () => {
            const now = Date.now();
            setCurrentTime(now);

            const totalDuration = triggerTime - reminder.createdAt;
            const elapsed = now - reminder.createdAt;

            if (totalDuration <= 0) {
                setProgress(100);
                return;
            }

            const percentage = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
            setProgress(percentage);
        };

        calculateProgress();
        const interval = setInterval(calculateProgress, 1000);

        return () => clearInterval(interval);
    }, [triggerTime, reminder.createdAt]);

    // Memoize event handlers
    const handleSave = useCallback(
        (recurrence?: RecurrenceRule) => {
            const dateTime = new Date(`${date}T${time}`);
            const newTriggerTime = dateTime.getTime();

            if (!isValidFutureTime(newTriggerTime)) {
                const errorMessage = 'Please select a future date and time';
                if (onError) {
                    onError(errorMessage);
                } else {
                    alert(errorMessage);
                }
                return;
            }

            onEdit(reminder.id, {
                triggerTime: newTriggerTime,
                recurrence,
            });
            setIsEditing(false);
        },
        [date, time, reminder.id, onEdit, onError]
    );

    const handleCancel = useCallback(() => {
        setDate(format(new Date(triggerTime), 'yyyy-MM-dd'));
        setTime(format(new Date(triggerTime), 'HH:mm'));
        setIsEditing(false);
    }, [triggerTime]);

    const handleEdit = useCallback(() => setIsEditing(true), []);
    const handleDelete = useCallback(() => onDelete(reminder.id), [reminder.id, onDelete]);

    const timeDisplay = formatDistance(triggerTime, currentTime);
    const scheduledAt = useMemo(() => format(triggerTime, 'MMM d, h:mm a'), [triggerTime]);

    return (
        <article className='rounded-[18px] border border-border bg-white p-3.5 text-foreground shadow-[0_3px_12px_rgba(16,32,60,0.07)]'>
            <ReminderItemHeader
                title={reminder.title}
                url={reminder.url}
                faviconData={reminder.faviconData}
            />
            {isEditing ? (
                <ReminderItemEditor
                    date={date}
                    time={time}
                    recurrence={reminder.recurrence}
                    onDateChange={setDate}
                    onTimeChange={setTime}
                    onSave={handleSave}
                    onCancel={handleCancel}
                />
            ) : (
                <>
                    <div className='mt-3 flex items-center justify-between gap-2'>
                        <div className='min-w-0'>
                            <div
                                className={`flex items-center gap-1.5 text-[13px] font-bold ${isPast ? 'text-destructive' : 'text-primary'}`}
                            >
                                <Clock className='size-3.5 shrink-0' aria-hidden='true' />
                                {isPast ? 'Overdue by' : 'Due in'} {timeDisplay}
                            </div>
                            <time
                                dateTime={new Date(triggerTime).toISOString()}
                                className='block pl-5 text-xs font-medium text-muted-foreground tabular-nums'
                            >
                                {scheduledAt}
                            </time>
                        </div>
                        <div className='flex shrink-0 items-center gap-1'>
                            <Button
                                size='icon-sm'
                                variant='ghost'
                                onClick={handleEdit}
                                className='cursor-pointer text-muted-foreground hover:text-primary hover:shadow-none focus-visible:ring-primary'
                                aria-label='Edit reminder'
                                title='Edit reminder'
                            >
                                <Pencil className='size-4' aria-hidden='true' />
                            </Button>
                            <Button
                                size='icon-sm'
                                variant='ghost'
                                onClick={handleDelete}
                                className='cursor-pointer text-muted-foreground hover:bg-red-50 hover:text-destructive hover:shadow-none focus-visible:ring-primary'
                                aria-label='Delete reminder'
                                title='Delete reminder'
                            >
                                <Trash2 className='size-4' aria-hidden='true' />
                            </Button>
                        </div>
                    </div>
                    <Progress
                        value={progress}
                        aria-label='Time elapsed'
                        aria-valuenow={Math.round(progress)}
                        className='mt-2.5 h-1 bg-accent'
                    />
                    {(isSnoozed || reminder.recurrence) && (
                        <div className='mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold'>
                            {isSnoozed && (
                                <span className='rounded-full bg-amber-50 px-2 py-1 text-amber-900'>
                                    Snoozed
                                </span>
                            )}
                            {reminder.recurrence && (
                                <span className='inline-flex items-center gap-1.5 rounded-full bg-accent px-2 py-1 text-primary'>
                                    <Repeat2 className='size-3.5 shrink-0' aria-hidden='true' />
                                    Repeats {formatRecurrenceLabel(reminder.recurrence)}
                                </span>
                            )}
                        </div>
                    )}
                </>
            )}
        </article>
    );
});
