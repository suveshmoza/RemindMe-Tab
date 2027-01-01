import { Progress as ProgressPrimitive } from '@base-ui/react/progress';

import { cn, type StyledProps } from '@/lib/utils';

function Progress({ className, value, ...props }: StyledProps<typeof ProgressPrimitive.Root>) {
    return (
        <ProgressPrimitive.Root
            data-slot='progress'
            value={value}
            className={cn(
                'bg-primary/20 relative h-2 w-full overflow-hidden rounded-full',
                className
            )}
            {...props}
        >
            <ProgressPrimitive.Indicator
                data-slot='progress-indicator'
                className='bg-primary transition-[width]'
            />
        </ProgressPrimitive.Root>
    );
}

export { Progress };
