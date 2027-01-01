import type { ComponentProps, ElementType } from 'react';

export { cn } from 'cn';

// Styled wrappers accept Tailwind classes while retaining Base UI's render props.
export type StyledProps<T extends ElementType> = Omit<ComponentProps<T>, 'className'> & {
    className?: string;
};
