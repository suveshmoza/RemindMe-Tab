import { format, startOfDay } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from './ui/dialog';
import { OptionMenu } from './ui/option-menu';
import { formatLocalDateTime, isValidFutureTime } from '@/utils/reminder-helpers';

interface Props {
    value: string;
    onChange: (value: string) => void;
    className: string;
}

export function DateTimeField(props: Props) {
    // Firefox's native calendar can open behind the extension panel.
    if (import.meta.env.FIREFOX) return <PopupDateTimeField {...props} />;
    return (
        <input
            type='datetime-local'
            aria-label='Date and time'
            className={props.className}
            value={props.value}
            min={formatLocalDateTime(Date.now())}
            onChange={(event) => props.onChange(event.target.value)}
            required
        />
    );
}

function timeOptions(count: number) {
    return Object.fromEntries(
        Array.from({ length: count }, (_, i) => [i, String(i).padStart(2, '0')])
    );
}

const hours = timeOptions(24);
const minutes = timeOptions(60);
const navigation =
    'grid size-8 place-items-center rounded-full hover:bg-accent disabled:opacity-30';

function PopupDateTimeField({ value, onChange, className }: Props) {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState(value);
    const [day, hour, minute] = draft.split(/[T:]/);
    const date = new Date(draft);
    const today = startOfDay(new Date());
    const valid =
        isValidFutureTime(date.getTime()) && formatLocalDateTime(date.getTime()) === draft;
    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (next) setDraft(value);
                setOpen(next);
            }}
        >
            <DialogTrigger
                className={'option-menu flex w-full items-center justify-between px-3 ' + className}
            >
                <span className='sr-only'>Date and time</span>
                {format(new Date(value), 'MMM d, yyyy · HH:mm')}
                <CalendarDays size={16} aria-hidden />
            </DialogTrigger>
            <DialogContent className='gap-3 rounded-2xl p-4'>
                <DialogTitle>Date and time</DialogTitle>
                <DayPicker
                    mode='single'
                    required
                    selected={date}
                    defaultMonth={date}
                    startMonth={today}
                    disabled={{ before: today }}
                    onSelect={(next) =>
                        setDraft(format(next, 'yyyy-MM-dd') + 'T' + hour + ':' + minute)
                    }
                    classNames={{
                        root: 'relative text-sm',
                        nav: 'absolute inset-x-0 flex justify-between',
                        button_previous: navigation,
                        button_next: navigation,
                        chevron: 'size-4 fill-primary',
                        month_caption: 'flex h-8 items-center justify-center font-semibold',
                        month_grid: 'w-full table-fixed',
                        weekday: 'h-7 text-xs font-medium text-muted-foreground',
                        day_button:
                            'mx-auto grid size-8 place-items-center rounded-full enabled:hover:bg-accent enabled:hover:text-primary disabled:opacity-30',
                        selected: '[&>button]:bg-primary [&>button]:text-white',
                        today: 'font-bold text-primary',
                    }}
                />
                <div className='flex items-center gap-2 border-t pt-3'>
                    <span className='shrink-0 text-sm font-semibold'>Time (24h)</span>
                    <OptionMenu
                        label='Hour'
                        value={String(Number(hour))}
                        options={hours}
                        onValueChange={(hour) => setDraft(day + 'T' + hours[hour] + ':' + minute)}
                    />
                    <span>:</span>
                    <OptionMenu
                        label='Minute'
                        value={String(Number(minute))}
                        options={minutes}
                        onValueChange={(minute) =>
                            setDraft(day + 'T' + hour + ':' + minutes[minute])
                        }
                    />
                </div>
                {!valid && (
                    <p className='text-xs text-destructive' role='alert'>
                        Choose a valid future date and time.
                    </p>
                )}
                <Button
                    type='button'
                    disabled={!valid}
                    onClick={() => {
                        onChange(draft);
                        setOpen(false);
                    }}
                >
                    Apply
                </Button>
            </DialogContent>
        </Dialog>
    );
}
