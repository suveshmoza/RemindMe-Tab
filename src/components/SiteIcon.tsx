import { Globe } from 'lucide-react';
import { useState } from 'react';

export function SiteIcon({ src }: { src?: string }) {
    const [failed, setFailed] = useState<string>();

    return (
        <span className='site-icon' aria-hidden='true'>
            {src && src !== failed ? (
                <img
                    src={src}
                    alt=''
                    width={20}
                    height={20}
                    className='object-contain'
                    onError={() => setFailed(src)}
                />
            ) : (
                <Globe size={20} />
            )}
        </span>
    );
}
