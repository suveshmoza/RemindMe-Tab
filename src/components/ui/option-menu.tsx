import { Menu } from '@base-ui/react/menu';
import { Check, ChevronDown } from 'lucide-react';

interface OptionMenuProps<T extends string> {
    id?: string;
    name?: string;
    label: string;
    value: T;
    options: Record<T, string>;
    onValueChange: (value: T) => void;
}

export function OptionMenu<T extends string>({
    id,
    name,
    label,
    value,
    options,
    onValueChange,
}: OptionMenuProps<T>) {
    return (
        <Menu.Root>
            {name && <input type='hidden' name={name} value={value} />}
            <Menu.Trigger
                id={id}
                className='option-menu flex h-9 w-full items-center justify-between rounded-md border border-input px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring data-popup-open:border-primary'
                aria-label={label + ', ' + options[value]}
            >
                {options[value]}
                <ChevronDown className='size-4 text-muted-foreground' aria-hidden />
            </Menu.Trigger>
            <Menu.Portal>
                <Menu.Positioner sideOffset={5} align='end' className='z-(--z-index-menu)'>
                    <Menu.Popup className='max-h-[var(--available-height)] min-w-[var(--anchor-width)] overflow-y-auto rounded-xl border border-border bg-card p-1 text-control font-medium text-foreground shadow-lg outline-none'>
                        <Menu.RadioGroup
                            value={value}
                            onValueChange={onValueChange}
                            aria-label={label}
                        >
                            {(Object.keys(options) as T[]).map((key) => (
                                <Menu.RadioItem
                                    key={key}
                                    value={key}
                                    closeOnClick
                                    className='flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 whitespace-nowrap outline-none select-none data-checked:font-semibold data-checked:text-primary data-highlighted:bg-accent'
                                >
                                    {options[key]}
                                    <Menu.RadioItemIndicator>
                                        <Check className='size-4' aria-hidden />
                                    </Menu.RadioItemIndicator>
                                </Menu.RadioItem>
                            ))}
                        </Menu.RadioGroup>
                    </Menu.Popup>
                </Menu.Positioner>
            </Menu.Portal>
        </Menu.Root>
    );
}
