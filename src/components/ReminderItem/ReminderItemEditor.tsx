import { memo } from 'react';
import { format } from 'date-fns';
import { Check, X } from 'lucide-react';
import type { RecurrenceRule } from '@/types/reminder';
import { Button } from '../ui/button';
import { RecurrenceFields, readRecurrence } from '../RecurrenceFields';

interface ReminderItemEditorProps {
    date: string;
    time: string;
    recurrence?: RecurrenceRule;
    onDateChange: (date: string) => void;
    onTimeChange: (time: string) => void;
    onSave: (recurrence?: RecurrenceRule) => void;
    onCancel: () => void;
}

export const ReminderItemEditor = memo(function ReminderItemEditor({
    date,
    time,
    recurrence,
    onDateChange,
    onTimeChange,
    onSave,
    onCancel,
}: ReminderItemEditorProps) {
    const today = format(new Date(), 'yyyy-MM-dd');
    return (
        <form
            className='editor mt-3 space-y-3 border-t border-border pt-3'
            onSubmit={(event) => {
                event.preventDefault();
                onSave(readRecurrence(event.currentTarget, recurrence?.occurrenceCount));
            }}
        >
            <div className='grid grid-cols-2 gap-2'>
                <label className='text-xs font-semibold'>
                    Date
                    <input
                        type='date'
                        value={date}
                        onChange={(e) => onDateChange(e.target.value)}
                        min={today}
                        className='mt-1.5'
                        required
                    />
                </label>
                <label className='text-xs font-semibold'>
                    Time
                    <input
                        type='time'
                        value={time}
                        onChange={(e) => onTimeChange(e.target.value)}
                        className='mt-1.5'
                        required
                    />
                </label>
            </div>
            <RecurrenceFields initial={recurrence} minDate={date || today} />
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
