import styles from '@/components/TaskHeading/TaskHeading.module.css';

import type { Task } from '@/types/task';

import { MoveRight, Clock3, History } from 'lucide-react';
import { formatDateTime } from '@/utils/date';

import { TaskStatus } from '@/components/TaskStatus/TaskStatus';
import { TaskPriority } from '@/components/TaskPriority/TaskPriority';
import { TaskSchedule } from '@/components/TaskSchedule/TaskSchedule';
import { ActionsMenu } from '@/components/ActionsMenu/ActionsMenu';

type TaskHeadingProps = {
  task: Task;
  compact?: boolean;
  showNumber?: boolean;
  showTimestamp?: boolean;
  userId?: string;
  onEdit?: () => void;
  onDelete?: () => void;
};

export function TaskHeading({
  task,
  compact = false,
  showNumber = false,
  showTimestamp = false,
  userId,
  onEdit,
  onDelete,
}: TaskHeadingProps) {
  const canManage = Boolean(userId && userId === task.created_by && onDelete);
  const isUpdated =
    new Date(task.updated_at).getTime() > new Date(task.created_at).getTime();

  const timestamp = isUpdated ? task.updated_at : task.created_at;

  return (
    <>
      <div className={styles.header}>
        {showNumber && (
          <span className={styles.number}># {task.task_number}</span>
        )}

        <span
          className={`${styles.description} ${compact ? styles.compact : ''}`}
        >
          {task.description}
        </span>

        <div className={styles.controls}>
          <TaskStatus status={task.status} />

          {canManage && onDelete && (
            <ActionsMenu onEdit={onEdit} onDelete={onDelete} />
          )}
        </div>
      </div>

      <div className={styles.content}>
        {showTimestamp ? (
          <span className={styles.timestamp}>
            {isUpdated ? (
              <History size={16} aria-hidden="true" />
            ) : (
              <Clock3 size={16} aria-hidden="true" />
            )}
            {isUpdated ? 'Изменена' : 'Создана'} {formatDateTime(timestamp)}
          </span>
        ) : (
          <>
            {task.client ? (
              <span className={styles.client}>
                <span className={styles.name}>{task.client.name}</span>
                <span className={styles.details}>
                  {`, ${task.client.inn}${task.client.kpp ? `‑${task.client.kpp}` : ''}`}
                </span>
              </span>
            ) : (
              <span className={styles.client}>Клиент не указан</span>
            )}
          </>
        )}

        {task.scheduled_at && (
          <span className={styles.schedule}>
            <TaskSchedule scheduledAt={task.scheduled_at} />
          </span>
        )}
      </div>

      <div className={styles.footer}>
        <span className={styles.people}>
          <span className={styles.creator}>
            {task.creatorName ?? 'Неизвестно'}
          </span>

          <MoveRight size={16} aria-hidden="true" />

          <span className={styles.assignee}>
            {task.assigneeName ?? 'Не назначен'}
          </span>
        </span>

        <span className={styles.priority}>
          <TaskPriority priority={task.priority} />
        </span>
      </div>
    </>
  );
}
