import { Bell } from 'lucide-react';
import type { Reminder, ReminderSchedule } from '@/types/reminder';
import { ReminderItem } from '@/components/ReminderItem/ReminderItem';
import { getTriggerTime } from '@/utils/reminder-helpers';

interface ReminderListProps {
    reminders: Reminder[];
    onDelete: (id: string) => void;
    onEdit: (id: string, updates: ReminderSchedule) => void;
    onError?: (message: string) => void;
    onNew: () => void;
}

export function ReminderList({ reminders, onDelete, onEdit, onError, onNew }: ReminderListProps) {
    if (reminders.length === 0) {
        return (
            <div className='empty-list'>
                <div className='empty-bell'>
                    <Bell size={34} strokeWidth={1.75} />
                </div>
                <h2 className='headline'>
                    All <em>clear.</em>
                </h2>
                <p>No active reminders. Set one for this tab to come back to it later.</p>
                <button className='primary-action' onClick={onNew}>
                    Set a reminder
                </button>
            </div>
        );
    }

    const upcoming = [...reminders].sort((a, b) => getTriggerTime(a) - getTriggerTime(b));
    return (
        <>
            <h2 className='headline'>
                Your <em>reminders.</em>
            </h2>
            <ul className='space-y-3'>
                {upcoming.map((reminder) => (
                    <li key={reminder.id}>
                        <ReminderItem
                            reminder={reminder}
                            onDelete={onDelete}
                            onEdit={onEdit}
                            onError={onError}
                        />
                    </li>
                ))}
            </ul>
        </>
    );
}
