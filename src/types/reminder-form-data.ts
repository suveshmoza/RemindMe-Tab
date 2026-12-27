import type { RecurrenceRule } from './reminder';

export interface ReminderFormData {
    triggerTime: number;
    title: string;
    url: string;
    faviconData?: string;
    tabId: number;
    recurrence?: RecurrenceRule;
}
