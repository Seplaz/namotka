import { TaskForm } from '@/components/TaskForm/TaskForm';
import type { TaskFormDraft } from '@/components/TaskForm/TaskForm.types';
import { createTask } from '@/services/tasksService';

type NewTaskProps = {
  onTaskCreated: () => Promise<void>;
  onClose: () => void;
  draft: TaskFormDraft;
  onDraftChange: (draft: TaskFormDraft) => void;
};

export function NewTask({
  onTaskCreated,
  onClose,
  draft,
  onDraftChange,
}: NewTaskProps) {
  async function handleSubmit(data: Parameters<typeof createTask>[0]) {
    await createTask(data);
    await onTaskCreated();
  }

  return (
    <TaskForm
      title="Новая намотка"
      submitText="Намотать"
      successMessage="Намотка успешно создана."
      errorMessage="Не удалось создать намотку. Проверьте данные и повторите попытку."
      draft={draft}
      onDraftChange={onDraftChange}
      onSubmit={handleSubmit}
      onClose={onClose}
    />
  );
}
