import { useState } from 'react';

import type { Task } from '@/types/task';
import type { TaskFormDraft } from '@/components/TaskForm/TaskForm.types';
import type { TaskFormData } from '@/services/tasksService';

import { TaskForm } from '@/components/TaskForm/TaskForm';
import { updateTask } from '@/services/tasksService';

type EditTaskProps = {
  task: Task;
  onClose: () => void;
  onUpdated: (task: Task) => void | Promise<void>;
};

function formatClientQuery(task: Task): string {
  const client = task.client;

  if (!client) return '';

  const requisites = client.kpp ? `${client.inn}-${client.kpp}` : client.inn;

  return `${requisites} ${client.name}`;
}

function getLocalDateTime(value: string | null) {
  if (!value) {
    return {
      date: '',
      time: '',
    };
  }

  const date = new Date(value);

  const localDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

  const localTime = [
    String(date.getHours()).padStart(2, '0'),
    String(date.getMinutes()).padStart(2, '0'),
  ].join(':');

  return {
    date: localDate,
    time: localTime,
  };
}

function createTaskDraft(task: Task): TaskFormDraft {
  const scheduled = getLocalDateTime(task.scheduled_at);

  return {
    clientQuery: formatClientQuery(task),
    contactName: task.contactName ?? '',
    phone: task.phone,
    description: task.description,
    priority: task.priority,
    scheduleCall: Boolean(task.scheduled_at),
    scheduledDate: scheduled.date,
    scheduledTime: scheduled.time,
    specialistId: task.assigned_to ?? '',
  };
}

export function EditTask({ task, onClose, onUpdated }: EditTaskProps) {
  const [draft, setDraft] = useState<TaskFormDraft>(() =>
    createTaskDraft(task),
  );

  const canChangeSpecialist =
    task.status === 'new' || task.status === 'waiting';

  async function handleSubmit(data: TaskFormData) {
    const updatedTask = await updateTask(task.id, {
      clientId: data.clientId,
      phone: data.phone,
      description: data.description,
      priority: data.priority,
      assignedTo: data.assignedTo,
      scheduledAt: data.scheduledAt,
    });

    await onUpdated(updatedTask);
  }

  return (
    <TaskForm
      title="Редактировать намотку"
      submitText="Сохранить изменения"
      successMessage="Намотка успешно обновлена"
      errorMessage="Не удалось сохранить изменения"
      onClose={onClose}
      onSubmit={handleSubmit}
      draft={draft}
      onDraftChange={setDraft}
      resetOnSuccess={false}
      canChangeSpecialist={canChangeSpecialist}
    />
  );
}
