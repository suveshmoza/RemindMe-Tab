import { RecurrenceFromNotificationPicker } from '@/components/RecurrenceFromNotificationPicker';
import { ReminderForm } from '@/components/ReminderForm';
import { ReminderList } from '@/components/ReminderList';
import { ToastContainer } from '@/components/ui/toast';
import { PENDING_RECURRENCE_STORAGE_KEY } from '@/constants';
import { useCurrentTab } from '@/hooks/useCurrentTab';
import { useReminders } from '@/hooks/useReminders';
import { useStorageListener } from '@/hooks/useStorageListener';
import { useToast } from '@/hooks/useToast';
import { List, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import iconUrl from '@/assets/icon.svg';
import type { ReminderFormData } from '@/types/reminder-form-data';
import type { ReminderSchedule } from '@/types/reminder';
import { storage } from 'wxt/utils/storage';

function App() {
    const [showList, setShowList] = useState<boolean | null>(null);
    const [pendingRecurrenceReminderId, setPendingRecurrenceReminderId] = useState<string | null>(
        null
    );
    const { currentTab, loading: tabLoading } = useCurrentTab();
    const {
        reminders,
        loading: remindersLoading,
        createReminder,
        updateReminder,
        deleteReminder,
        makeRecurring,
        loadReminders,
    } = useReminders();
    const { toasts, showError, showSuccess, removeToast } = useToast();

    const loading = tabLoading || showList === null;

    // Choose the opening screen once. Later refreshes must preserve the user's view.
    useEffect(() => {
        if (!remindersLoading && showList === null) {
            setShowList(reminders.length > 0);
        }
    }, [remindersLoading, reminders.length, showList]);

    // Check for pending recurrence from notification on mount + listen for changes
    useEffect(() => {
        (async () => {
            const pendingId = await storage.getItem<string>(PENDING_RECURRENCE_STORAGE_KEY);
            if (pendingId) {
                setPendingRecurrenceReminderId(pendingId);
            }
        })();

        const unwatch = storage.watch<string>(PENDING_RECURRENCE_STORAGE_KEY, (newValue) => {
            setPendingRecurrenceReminderId(newValue ?? null);
        });

        return () => {
            unwatch();
        };
    }, []);

    const handleRecurrencePick = useCallback(
        async (intervalMinutes: number) => {
            if (!pendingRecurrenceReminderId) return;
            try {
                await makeRecurring(pendingRecurrenceReminderId, intervalMinutes);
                showSuccess(`Reminder set to repeat every ${intervalMinutes} minutes`);
            } catch (error) {
                const message = error instanceof Error ? error.message : 'Failed to set recurring';
                showError(message);
            } finally {
                await storage.removeItem(PENDING_RECURRENCE_STORAGE_KEY);
                setPendingRecurrenceReminderId(null);
            }
        },
        [pendingRecurrenceReminderId, makeRecurring, showSuccess, showError]
    );

    const handleRecurrenceCancel = useCallback(async () => {
        await storage.removeItem(PENDING_RECURRENCE_STORAGE_KEY);
        setPendingRecurrenceReminderId(null);
    }, []);

    // Set up storage listener
    useStorageListener({
        onRemindersChange: useCallback(() => {
            // Reload reminders when storage changes
            loadReminders();
        }, [loadReminders]),
        onPoll: loadReminders,
    });

    const handleCreateReminder = useCallback(
        async (data: ReminderFormData) => {
            try {
                await createReminder(data);
                setShowList(true);
                showSuccess('Reminder set');
            } catch (error) {
                const message =
                    error instanceof Error ? error.message : 'Failed to create reminder';
                showError(message);
            }
        },
        [createReminder, showError, showSuccess]
    );

    const handleUpdateReminder = useCallback(
        async (id: string, updates: ReminderSchedule) => {
            try {
                await updateReminder(id, updates);
                showSuccess('Reminder updated');
            } catch (error) {
                const message =
                    error instanceof Error ? error.message : 'Failed to update reminder';
                showError(message);
            }
        },
        [updateReminder, showSuccess, showError]
    );

    const handleDeleteReminder = useCallback(
        async (id: string) => {
            try {
                await deleteReminder(id);
                showSuccess('Reminder deleted');
            } catch (error) {
                const message =
                    error instanceof Error ? error.message : 'Failed to delete reminder';
                showError(message);
            }
        },
        [deleteReminder, showSuccess, showError]
    );

    return (
        <div className='popup'>
            <header className='masthead'>
                <h1>
                    <img src={iconUrl} alt='' width='33' height='33' />
                    RemindMe Tab
                </h1>
                {!loading && (
                    <button
                        type='button'
                        className='switch-view'
                        onClick={() => setShowList(!showList)}
                    >
                        {showList ? (
                            <>
                                <Plus size={16} /> New reminder
                            </>
                        ) : (
                            <>
                                <List size={16} /> Reminders <span>{reminders.length}</span>
                            </>
                        )}
                    </button>
                )}
            </header>
            <main key={showList ? 'list' : 'new'} className='content'>
                {loading ? (
                    <p role='status' className='text-center'>
                        Loading…
                    </p>
                ) : showList ? (
                    <ReminderList
                        reminders={reminders}
                        onDelete={handleDeleteReminder}
                        onEdit={handleUpdateReminder}
                        onError={showError}
                        onNew={() => setShowList(false)}
                    />
                ) : (
                    <>
                        <h2 className='headline'>
                            Remind me <em>later.</em>
                        </h2>
                        <ReminderForm
                            onSubmit={handleCreateReminder}
                            currentTab={currentTab || undefined}
                        />
                    </>
                )}
            </main>
            <RecurrenceFromNotificationPicker
                open={!!pendingRecurrenceReminderId}
                onPick={handleRecurrencePick}
                onCancel={handleRecurrenceCancel}
            />

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}

export default App;
