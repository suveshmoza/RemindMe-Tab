import { useId, useState } from 'react';
import { format } from 'date-fns';
import { Repeat2 } from 'lucide-react';
import type { RecurrencePattern, RecurrenceEndCondition, RecurrenceRule } from '@/types/reminder';
import { NativeSelect } from '@/components/ui/native-select';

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
                <NativeSelect
                    id={id + '-repeat'}
                    name='repeat'
                    value={repeat}
                    onChange={(e) => setRepeat(e.target.value as typeof repeat)}
                >
                    <option value='never'>Never</option>
                    <option value='daily'>Daily</option>
                    <option value='weekly'>Weekly</option>
                    <option value='every-n-minutes'>Custom minutes</option>
                    <option value='every-n-hours'>Custom hours</option>
                    <option value='every-n-days'>Custom days</option>
                </NativeSelect>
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
                    <NativeSelect
                        id={id + '-end'}
                        name='end'
                        value={end}
                        onChange={(e) => setEnd(e.target.value as RecurrenceEndCondition)}
                    >
                        <option value='forever'>Never</option>
                        <option value='after-occurrences'>After N times</option>
                        <option value='until-date'>On a date</option>
                    </NativeSelect>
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
