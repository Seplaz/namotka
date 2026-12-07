import styles from '@/components/TaskListItem/TaskListItem.module.css';

import type { Task } from '@/types/task';

import { TaskHeading } from '@/components/TaskHeading/TaskHeading';

type TaskListItemProps = {
  task: Task;
  isSelected: boolean;
  onSelect: (taskId: string) => void;
};

export function TaskListItem({
  task,
  isSelected,
  onSelect,
}: TaskListItemProps) {
  return (
    <button
      type="button"
      className={styles.item}
      data-selected={isSelected}
      data-priority={task.priority}
      aria-pressed={isSelected}
      aria-label={`Выбрать намотку № ${task.task_number}`}
      onClick={() => onSelect(task.id)}
    >
      <TaskHeading task={task} compact />
    </button>
  );
}
