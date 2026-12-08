import type { TaskPriority } from '@/types/task';

export type TaskFormDraft = {
  clientQuery: string;
  contactName: string;
  phone: string;
  description: string;
  priority: TaskPriority;
  scheduleCall: boolean;
  scheduledDate: string;
  scheduledTime: string;
  specialistId: string;
};

export const initialTaskDraft: TaskFormDraft = {
  clientQuery: '',
  contactName: '',
  phone: '',
  description: '',
  priority: 'medium',
  scheduleCall: false,
  scheduledDate: '',
  scheduledTime: '',
  specialistId: '',
};
