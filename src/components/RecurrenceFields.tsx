import { useId, useState } from 'react';
import { format } from 'date-fns';
import { Repeat2 } from 'lucide-react';
import type { RecurrencePattern, RecurrenceEndCondition, RecurrenceRule } from '@/types/reminder';
import { OptionMenu } from '@/components/ui/option-menu';

export function readRecurrence(
    form: HTMLFormElement,
    occurrenceCount = 0
): RecurrenceRule | undefined {
    const data = new FormData(form);
    const pattern = data.get('repeat') as RecurrencePattern | 'never';
    if (pattern === 'never') return undefined;

    const endCondition = data.get('end') as RecurrenceEndCondition;
    const rule: RecurrenceRule = { pattern, endCondition, occurrenceCount };
    if (data.has('interval')) rule.interval = Number(data.get('interval'));
    if (endCondition === 'after-occurrences') {
        rule.endAfterOccurrences = Number(data.get('occurrences'));
    } else if (endCondition === 'until-date') {
        // Include the entire selected day in the user's local time zone.
        rule.endDate = new Date(data.get('endDate') + 'T23:59:59.999').getTime();
    }
    return rule;
}

interface RecurrenceFieldsProps {
    initial?: RecurrenceRule;
    minDate: string;
}

export function RecurrenceFields({ initial, minDate }: RecurrenceFieldsProps) {
    const id = useId();
    const [repeat, setRepeat] = useState<RecurrencePattern | 'never'>(initial?.pattern ?? 'never');
    const [end, setEnd] = useState<RecurrenceEndCondition>(initial?.endCondition ?? 'forever');

    return (
        <div className='repeat-options'>
            <div className='form-row'>
                <label htmlFor={id + '-repeat'}>
                    <Repeat2 size={17} /> Repeat
                </label>
                <OptionMenu
                    id={id + '-repeat'}
                    name='repeat'
                    label='Repeat'
                    value={repeat}
                    onValueChange={setRepeat}
                    options={{
                        never: 'Never',
                        daily: 'Daily',
                        weekly: 'Weekly',
                        'every-n-minutes': 'Custom minutes',
                        'every-n-hours': 'Custom hours',
                        'every-n-days': 'Custom days',
                    }}
                />
            </div>

            {repeat.startsWith('every-n-') && (
                <label className='form-row'>
                    Every
                    <span className='inline-field'>
                        <input
                            type='number'
                            name='interval'
                            aria-label='Repeat interval'
                            min='1'
                            defaultValue={initial?.interval ?? 1}
                            required
                        />
                        {repeat.replace('every-n-', '')}
                    </span>
                </label>
            )}

            {repeat !== 'never' && (
                <div className='form-row'>
                    <label htmlFor={id + '-end'}>Ends</label>
                    <OptionMenu
                        id={id + '-end'}
                        name='end'
                        label='Ends'
                        value={end}
                        onValueChange={setEnd}
                        options={{
                            forever: 'Never',
                            'after-occurrences': 'After N times',
                            'until-date': 'On a date',
                        }}
                    />
                </div>
            )}

            {repeat !== 'never' && end === 'after-occurrences' && (
                <label className='form-row'>
                    Occurrences
                    <input
                        type='number'
                        name='occurrences'
                        min='1'
                        defaultValue={initial?.endAfterOccurrences ?? 5}
                        required
                    />
                </label>
            )}
            {repeat !== 'never' && end === 'until-date' && (
                <label className='form-row'>
                    End date
                    <input
                        type='date'
                        name='endDate'
                        min={minDate}
                        defaultValue={initial?.endDate ? format(initial.endDate, 'yyyy-MM-dd') : ''}
                        required
                    />
                </label>
            )}
        </div>
    );
}
