import type { Reminder, ReminderSchedule } from './reminder';

export type MessageType =
    | { type: 'createReminder'; reminder: Reminder }
    | { type: 'updateReminder'; id: string; updates: ReminderSchedule }
    | { type: 'deleteReminder'; id: string }
    | { type: 'getReminders' }
    | { type: 'snoozeReminder'; id: string; minutes: number }
    | { type: 'makeRecurring'; id: string; intervalMinutes: number };

export type MessageResponse =
    | { success: true; reminders?: Reminder[] }
    | { success: false; error: string };
