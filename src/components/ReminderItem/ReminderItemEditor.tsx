import { memo, useState } from 'react';
import { formatLocalDateTime } from '@/utils/reminder-helpers';
import { Check, X } from 'lucide-react';
import type { RecurrenceRule } from '@/types/reminder';
import { Button } from '../ui/button';
import { RecurrenceFields, readRecurrence } from '../RecurrenceFields';

interface ReminderItemEditorProps {
    triggerTime: number;
    recurrence?: RecurrenceRule;
    onSave: (triggerTime: number, recurrence?: RecurrenceRule) => void;
    onCancel: () => void;
}

export const ReminderItemEditor = memo(function ReminderItemEditor({
    triggerTime,
    recurrence,
    onSave,
    onCancel,
}: ReminderItemEditorProps) {
    const [dateTime, setDateTime] = useState(() => formatLocalDateTime(triggerTime));
    const now = formatLocalDateTime(Date.now());
    return (
        <form
            className='editor mt-3 space-y-3 border-t border-border pt-3'
            onSubmit={(event) => {
                event.preventDefault();
                onSave(
                    new Date(dateTime).getTime(),
                    readRecurrence(event.currentTarget, recurrence?.occurrenceCount)
                );
            }}
        >
            <label className='block text-xs font-semibold'>
                Date and time
                <input
                    type='datetime-local'
                    value={dateTime}
                    onChange={(e) => setDateTime(e.target.value)}
                    min={now}
                    className='mt-1.5'
                    required
                />
            </label>
            <RecurrenceFields initial={recurrence} minDate={(dateTime || now).slice(0, 10)} />
            <div className='grid grid-cols-2 gap-2'>
                <Button type='button' variant='outline' onClick={onCancel}>
                    <X aria-hidden /> Cancel
                </Button>
                <Button type='submit'>
                    <Check aria-hidden /> Save
                </Button>
            </div>
        </form>
    );
});
