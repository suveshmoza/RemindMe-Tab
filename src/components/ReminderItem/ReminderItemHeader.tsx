import { memo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SiteIcon } from '@/components/SiteIcon';
import { siteDetails } from '@/utils/site';

interface ReminderItemHeaderProps {
    title: string;
    url: string;
    faviconData?: string;
}

export const ReminderItemHeader = memo(function ReminderItemHeader({
    title,
    url,
    faviconData,
}: ReminderItemHeaderProps) {
    const { hostname, iconUrl } = siteDetails(url, faviconData);

    return (
        <div className='flex items-center gap-2.5'>
            <SiteIcon src={iconUrl} />
            <div className='min-w-0 flex-1'>
                <h4
                    className='truncate text-title font-bold leading-5 tracking-tight'
                    title={title}
                >
                    {title}
                </h4>
                <p className='mt-0.5 truncate text-xs text-muted-foreground' title={url}>
                    {hostname}
                </p>
            </div>
            <a
                href={url}
                target='_blank'
                rel='noreferrer'
                className='inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-accent px-3 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                title={url}
            >
                Visit
                <ArrowUpRight className='size-3.5' aria-hidden='true' />
            </a>
        </div>
    );
});
