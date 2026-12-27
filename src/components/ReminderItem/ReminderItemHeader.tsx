import { memo, useMemo } from 'react';
import { ArrowUpRight, Globe } from 'lucide-react';

interface ReminderItemHeaderProps {
    title: string;
    url: string;
}

export const ReminderItemHeader = memo(function ReminderItemHeader({
    title,
    url,
}: ReminderItemHeaderProps) {
    const hostname = useMemo(() => {
        try {
            return new URL(url).hostname.replace(/^www\./, '') || url;
        } catch {
            return url;
        }
    }, [url]);

    return (
        <div className='flex items-center gap-3'>
            <div className='min-w-0 flex-1'>
                <h4
                    className='truncate text-[15px] font-bold leading-5 tracking-tight'
                    title={title}
                >
                    {title}
                </h4>
                <div className='mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground'>
                    <Globe className='size-3 shrink-0' aria-hidden='true' />
                    <span className='truncate' title={url}>
                        {hostname}
                    </span>
                </div>
            </div>
            <a
                href={url}
                target='_blank'
                rel='noreferrer'
                className='inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-accent px-3 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                title={url}
            >
                Visit
                <ArrowUpRight className='size-3.5' aria-hidden='true' />
            </a>
        </div>
    );
});
