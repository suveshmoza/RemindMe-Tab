import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ToastProps {
    id: string;
    message: string;
    type?: 'error' | 'success' | 'info';
    onClose: (id: string) => void;
}

const tones = {
    success: { icon: CheckCircle2, color: 'text-emerald-800' },
    info: { icon: Info, color: 'text-primary' },
    error: { icon: AlertCircle, color: 'text-destructive' },
};

export function Toast({ id, message, type = 'error', onClose }: ToastProps) {
    useEffect(() => {
        const timer = window.setTimeout(() => onClose(id), type === 'success' ? 2400 : 5000);
        return () => window.clearTimeout(timer);
    }, [id, onClose, type]);

    const { icon: Icon, color } = tones[type];

    return (
        <div
            className={cn(
                'mx-4 mb-3 flex items-center gap-2 rounded-2xl bg-white py-1.5 pl-3 pr-1.5 text-[13px] font-semibold shadow-md',
                color
            )}
        >
            <Icon size={17} className='shrink-0' aria-hidden />
            <p className='min-w-0 wrap-break-word'>{message}</p>
            <button
                type='button'
                onClick={() => onClose(id)}
                className='rounded-full p-1.5 text-muted-foreground hover:bg-muted'
                aria-label='Dismiss notification'
            >
                <X size={15} aria-hidden />
            </button>
        </div>
    );
}

interface ToastContainerProps {
    toasts: Array<Omit<ToastProps, 'onClose'>>;
    onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
    return (
        <div aria-live='polite' className='flex shrink-0 flex-col items-center'>
            {toasts.map((toast) => (
                <Toast key={toast.id} {...toast} onClose={onRemove} />
            ))}
        </div>
    );
}
