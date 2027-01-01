import { format, isValid } from 'date-fns';
import { Bell, CalendarDays, Check, Clock3 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { TimeMode, DurationUnit } from '@/types/reminder-form';
import type { ReminderFormData } from '@/types/reminder-form-data';
import { RecurrenceFields, readRecurrence } from '@/components/RecurrenceFields';
import type { TabInfo } from '@/types/tab';
import { DEFAULT_REMINDER_DELAY_MS } from '@/constants';
import { isValidFutureTime } from '@/utils/reminder-helpers';
import { NativeSelect } from '@/components/ui/native-select';
import { SiteIcon } from '@/components/SiteIcon';
import { siteDetails } from '@/utils/site';

interface ReminderFormProps {
    onSubmit: (data: ReminderFormData) => Promise<void>;
    currentTab?: TabInfo;
}

const presets = [
    { label: '5 min', amount: '5', unit: 'minutes' },
    { label: '30 min', amount: '30', unit: 'minutes' },
    { label: '2 hours', amount: '2', unit: 'hours' },
    { label: '1 day', amount: '1', unit: 'days' },
] as const;
const minutesPerUnit = { minutes: 1, hours: 60, days: 1440 };

export function ReminderForm({ onSubmit, currentTab }: ReminderFormProps) {
    const site = currentTab && siteDetails(currentTab.url, currentTab.faviconData);
    const [mode, setMode] = useState<TimeMode>('duration');
    const [duration, setDuration] = useState('');
    const [unit, setUnit] = useState<DurationUnit>('minutes');
    const [initialTime] = useState(() => new Date(Date.now() + DEFAULT_REMINDER_DELAY_MS));
    const [date, setDate] = useState(() => format(initialTime, 'yyyy-MM-dd'));
    const [time, setTime] = useState(() => format(initialTime, 'HH:mm'));

    const [saving, setSaving] = useState(false);
    const [expired, setExpired] = useState(false);

    const today = format(new Date(), 'yyyy-MM-dd');
    const amount = Number(duration);
    const invalidAmount = mode === 'duration' && (!Number.isInteger(amount) || amount < 1);
    const delay = amount * minutesPerUnit[unit];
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
        if (!currentTab || saving || invalidAmount || invalidDelay) return;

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
                faviconData: currentTab.faviconData,
                tabId: currentTab.id,
                ...(recurrence && { recurrence }),
            });
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className='composer'>
            {currentTab && site ? (
                <div className='current-tab'>
                    <SiteIcon src={site.iconUrl} />
                    <div className='min-w-0'>
                        <p className='truncate' title={currentTab.title}>
                            {currentTab.title}
                        </p>
                        <p className='truncate' title={currentTab.url}>
                            {site.hostname}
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
                        <div className='pair duration-fields'>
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
                        <div className='presets' role='group' aria-label='Quick reminders'>
                            {presets.map((preset) => {
                                const active = duration === preset.amount && unit === preset.unit;
                                return (
                                    <button
                                        key={preset.label}
                                        type='button'
                                        aria-pressed={active}
                                        onClick={() => {
                                            setDuration(preset.amount);
                                            setUnit(preset.unit);
                                        }}
                                    >
                                        {active && (
                                            <Check aria-hidden size={14} strokeWidth={2.5} />
                                        )}
                                        {preset.label}
                                    </button>
                                );
                            })}
                        </div>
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
                disabled={!currentTab || invalidAmount || invalidTime || invalidDelay || saving}
            >
                <Bell size={18} /> {saving ? 'Saving…' : 'Set reminder'}
            </button>
        </form>
    );
}
