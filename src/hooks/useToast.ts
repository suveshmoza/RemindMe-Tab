import { Toast } from '@base-ui/react/toast';
import { useCallback } from 'react';

export function useToast() {
    const { add, close } = Toast.useToastManager();

    const showToast = useCallback(
        (title: string, type: 'error' | 'success' | 'info') => {
            // The popup has space for one notification at a time.
            close();
            add({ title, type, timeout: type === 'success' ? 2400 : 5000 });
        },
        [add, close]
    );

    const showError = useCallback((message: string) => showToast(message, 'error'), [showToast]);
    const showSuccess = useCallback(
        (message: string) => showToast(message, 'success'),
        [showToast]
    );
    const showInfo = useCallback((message: string) => showToast(message, 'info'), [showToast]);

    return { showError, showSuccess, showInfo };
}
