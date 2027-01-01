import { Input as InputPrimitive } from '@base-ui/react/input';

import { cn, type StyledProps } from '@/lib/utils';

function Input({ className, type, ...props }: StyledProps<typeof InputPrimitive>) {
    return (
        <InputPrimitive
            type={type}
            data-slot='input'
            className={cn(
                'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input/50 h-11 w-full rounded-2xl border-2 bg-transparent px-4 py-2 text-base shadow-sm transition-all duration-300 outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
                'focus-visible:border-primary focus-visible:ring-primary/20 focus-visible:ring-[4px] hover:border-primary/50 hover:shadow-md hover:shadow-primary/10',
                'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
                className
            )}
            {...props}
        />
    );
}

export { Input };
