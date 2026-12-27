import { format, isValid } from 'date-fns';
import { Bell, CalendarDays, Clock3, Globe } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { TimeMode, DurationUnit } from '@/types/reminder-form';
import type { ReminderFormData } from '@/types/reminder-form-data';
import { RecurrenceFields, readRecurrence } from '@/components/RecurrenceFields';
import type { TabInfo } from '@/types/tab';
import { DEFAULT_REMINDER_DELAY_MS } from '@/constants';
import { isValidFutureTime } from '@/utils/reminder-helpers';
import { NativeSelect } from '@/components/ui/native-select';

interface ReminderFormProps {
    onSubmit: (data: ReminderFormData) => Promise<void>;
    currentTab?: TabInfo;
}

const presets = [
    { label: '30 min', minutes: 30 },
    { label: '2 hours', minutes: 120 },
    { label: '1 day', minutes: 1440 },
    { label: 'Custom', minutes: null },
];
const minutesPerUnit = { minutes: 1, hours: 60, days: 1440 };

function tabDomain(url: string) {
    try {
        const parsed = new URL(url);
        return parsed.hostname.replace(/^www\./, '') || parsed.protocol;
    } catch {
        return url;
    }
}

export function ReminderForm({ onSubmit, currentTab }: ReminderFormProps) {
    const [mode, setMode] = useState<TimeMode>('duration');
    const [preset, setPreset] = useState<number | null>(30);
    const [duration, setDuration] = useState('');
    const [unit, setUnit] = useState<DurationUnit>('minutes');
    const [initialTime] = useState(() => new Date(Date.now() + DEFAULT_REMINDER_DELAY_MS));
    const [date, setDate] = useState(() => format(initialTime, 'yyyy-MM-dd'));
    const [time, setTime] = useState(() => format(initialTime, 'HH:mm'));

    const [saving, setSaving] = useState(false);
    const [expired, setExpired] = useState(false);

    const today = format(new Date(), 'yyyy-MM-dd');
    const delay = preset ?? Number(duration) * minutesPerUnit[unit];
    const scheduled = new Date(date + 'T' + time).getTime();
    const invalidTime = mode === 'specific' && (!isValidFutureTime(scheduled) || expired);
    const firstTime = mode === 'duration' ? Date.now() + delay * 60000 : scheduled;
    const invalidDelay = mode === 'duration' && !isValid(firstTime);
    const firstDate =
        isValidFutureTime(firstTime) && isValid(firstTime)
            ? format(firstTime, 'yyyy-MM-dd')
            : today;

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!currentTab || saving || invalidDelay) return;

        const triggerTime = mode === 'duration' ? Date.now() + delay * 60000 : scheduled;
        if (!isValidFutureTime(triggerTime)) {
            setExpired(true);
            return;
        }

        const recurrence = readRecurrence(event.currentTarget);
        setSaving(true);
        try {
            await onSubmit({
                triggerTime,
                title: currentTab.title,
                url: currentTab.url,
                tabId: currentTab.id,
                ...(recurrence && { recurrence }),
            });
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className='composer'>
            {currentTab ? (
                <div className='current-tab'>
                    <span>
                        <Globe size={20} aria-hidden />
                    </span>
                    <div className='min-w-0'>
                        <p className='truncate' title={currentTab.title}>
                            {currentTab.title}
                        </p>
                        <p className='truncate' title={currentTab.url}>
                            {tabDomain(currentTab.url)}
                        </p>
                    </div>
                </div>
            ) : (
                <p role='alert' className='validation'>
                    Open a tab to set a reminder.
                </p>
            )}

            <fieldset className='timing'>
                <legend className='sr-only'>When should we remind you?</legend>
                <div className='mode-switch'>
                    <button
                        type='button'
                        aria-pressed={mode === 'duration'}
                        onClick={() => setMode('duration')}
                    >
                        <Clock3 size={15} /> Remind me in
                    </button>
                    <button
                        type='button'
                        aria-pressed={mode === 'specific'}
                        onClick={() => setMode('specific')}
                    >
                        <CalendarDays size={15} /> Date &amp; time
                    </button>
                </div>
                {mode === 'duration' ? (
                    <>
                        <div className='presets'>
                            {presets.map(({ label, minutes }) => (
                                <button
                                    type='button'
                                    key={label}
                                    aria-pressed={preset === minutes}
                                    onClick={() => setPreset(minutes)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        {preset === null && (
                            <div className='pair'>
                                <input
                                    type='number'
                                    min='1'
                                    placeholder='e.g. 15'
                                    aria-label='Duration'
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                    required
                                />
                                <NativeSelect
                                    value={unit}
                                    aria-label='Duration unit'
                                    onChange={(e) => setUnit(e.target.value as DurationUnit)}
                                >
                                    <option value='minutes'>Minutes</option>
                                    <option value='hours'>Hours</option>
                                    <option value='days'>Days</option>
                                </NativeSelect>
                            </div>
                        )}
                    </>
                ) : (
                    <div className='pair'>
                        <input
                            aria-label='Date'
                            type='date'
                            min={today}
                            value={date}
                            onChange={(e) => {
                                setDate(e.target.value);
                                setExpired(false);
                            }}
                            required
                        />
                        <input
                            aria-label='Time'
                            type='time'
                            value={time}
                            onChange={(e) => {
                                setTime(e.target.value);
                                setExpired(false);
                            }}
                            required
                        />
                    </div>
                )}
                {invalidDelay && (
                    <p className='validation' role='alert'>
                        Choose a shorter duration.
                    </p>
                )}
                {invalidTime && (
                    <p className='validation' role='alert'>
                        Choose a future date and time.
                    </p>
                )}
            </fieldset>

            <RecurrenceFields minDate={firstDate} />

            <button
                type='submit'
                className='primary-action'
                disabled={!currentTab || invalidTime || invalidDelay || saving}
            >
                <Bell size={18} /> {saving ? 'Saving…' : 'Set reminder'}
            </button>
        </form>
    );
}
