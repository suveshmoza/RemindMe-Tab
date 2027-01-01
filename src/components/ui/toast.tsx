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
        <Toast.Viewport className='grid shrink-0 items-end justify-items-center'>
            {toasts.map((toast) => {
                const { icon: Icon, color } =
                    tones[toast.type === 'success' || toast.type === 'info' ? toast.type : 'error'];
                return (
                    <Toast.Root
                        key={toast.id}
                        toast={toast}
                        className={cn(
                            'col-start-1 row-start-1 mx-4 mb-3 flex items-center gap-2 rounded-2xl bg-card py-1.5 pl-3 pr-1.5 text-control font-semibold shadow-md',
                            'transition-[opacity,translate] duration-(--duration-toast-enter) ease-out motion-reduce:transition-none',
                            'data-starting-style:translate-y-3 data-starting-style:opacity-0',
                            'data-ending-style:pointer-events-none data-ending-style:translate-y-3 data-ending-style:opacity-0 data-ending-style:duration-(--duration-toast-exit) data-ending-style:ease-in',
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
