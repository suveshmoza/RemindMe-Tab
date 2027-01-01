import { Field } from '@base-ui/react/field';

import { cn, type StyledProps } from '@/lib/utils';

function Label({ className, ...props }: StyledProps<typeof Field.Label>) {
    return (
        <Field.Label
            data-slot='label'
            className={cn(
                'flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:pointer-events-none data-disabled:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
                className
            )}
            {...props}
        />
    );
}

export { Label };
