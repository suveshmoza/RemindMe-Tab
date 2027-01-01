import { Toast } from '@base-ui/react/toast';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const tones = {
    success: { icon: CheckCircle2, color: 'text-emerald-800' },
    info: { icon: Info, color: 'text-primary' },
    error: { icon: AlertCircle, color: 'text-destructive' },
};

export function ToastContainer() {
    const { toasts } = Toast.useToastManager();

    return (
        <Toast.Viewport className='flex shrink-0 flex-col items-center'>
            {toasts.map((toast) => {
                const { icon: Icon, color } =
                    tones[toast.type === 'success' || toast.type === 'info' ? toast.type : 'error'];
                return (
                    <Toast.Root
                        key={toast.id}
                        toast={toast}
                        className={cn(
                            'mx-4 mb-3 flex items-center gap-2 rounded-2xl bg-white py-1.5 pl-3 pr-1.5 text-[13px] font-semibold shadow-md data-ending-style:hidden',
                            color
                        )}
                    >
                        <Icon size={17} className='shrink-0' aria-hidden />
                        <Toast.Title className='min-w-0 wrap-break-word' />
                        <Toast.Close
                            aria-hidden={false}
                            className='rounded-full p-1.5 text-muted-foreground hover:bg-muted'
                            aria-label='Dismiss notification'
                        >
                            <X size={15} aria-hidden />
                        </Toast.Close>
                    </Toast.Root>
                );
            })}
        </Toast.Viewport>
    );
}
