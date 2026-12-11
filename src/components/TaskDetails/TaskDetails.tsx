import styles from '@/components/TaskDetails/TaskDetails.module.css';

import { useState } from 'react';
import { ArrowRight, Check, Undo2 } from 'lucide-react';

import { useToast } from '@/hooks/useToast';

import type { Task } from '@/types/task';
import type { Comment } from '@/types/comment';

import { TaskHeading } from '@/components/TaskHeading/TaskHeading';
import { CopyButton } from '@/components/CopyButton/CopyButton';
import { Comments } from '@/components/Comments/Comments';
import { Button } from '@/components/Button/Button';
import { Confirm } from '@/components/Confirm/Confirm';
import { Modal } from '@/components/Modal/Modal';
import { EditTask } from '@/components/EditTask/EditTask';
import { TaskFooter } from '@/components/TaskFooter/TaskFooter';

type TaskDetailsProps = {
  task: Task | null;
  userId: string;
  comments: Comment[];
  onStartTask?: (taskId: string) => Promise<void>;
  onReturnTask?: (taskId: string) => Promise<void>;
  onCompleteTask?: (taskId: string) => Promise<void>;
  onAddComment?: (taskId: string, content: string) => Promise<void>;
  onEditComment?: (commentId: string, content: string) => Promise<void>;
  onDeleteComment?: (taskId: string, commentId: string) => Promise<void>;
  onDeleteTask?: (taskId: string) => Promise<void>;
  onTaskUpdated?: (task: Task) => void | Promise<void>;
};

type PendingAction = 'start' | 'return' | 'complete' | null;

export function TaskDetails({
  task,
  userId,
  comments,
  onStartTask,
  onReturnTask,
  onCompleteTask,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onDeleteTask,
  onTaskUpdated,
}: TaskDetailsProps) {
  const { showToast } = useToast();

  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  if (!task) {
    return (
      <section className={styles.details}>
        <div className={styles.empty}>
          <p className={styles.message}>Выберите намотку из списка</p>
        </div>
      </section>
    );
  }

  const taskId = task.id;

  const canEdit =
    userId === task.created_by &&
    ['new', 'waiting', 'in_progress'].includes(task.status) &&
    Boolean(onTaskUpdated);

  function handleEditTask() {
    if (canEdit) {
      setIsEditModalOpen(true);
    }
  }

  const isNew = task.status === 'new';
  const isWaiting = task.status === 'waiting';
  const isInProgress = task.status === 'in_progress';

  const canStart = (isNew || isWaiting) && Boolean(onStartTask);
  const canReturn = isInProgress && Boolean(onReturnTask);
  const canComplete = isInProgress && Boolean(onCompleteTask);

  const hasActions = canStart || canReturn || canComplete;

  const footerTitle = isInProgress ? 'Задача в работе' : 'Задача свободна';

  const footerDescription = isInProgress
    ? task.assigneeName
      ? `Исполнитель: ${task.assigneeName}`
      : undefined
    : 'Возьмите её в работу, когда будете готовы';

  const clientName = task.client?.name ?? 'Клиент не указан';
  const inn = task.client?.inn ?? '';
  const kpp = task.client?.kpp ?? '';

  async function performAction(
    action: Exclude<PendingAction, null>,
    callback: ((taskId: string) => Promise<void>) | undefined,
    successMessage?: string,
    errorMessage = 'Не удалось изменить статус намотки',
  ) {
    if (!callback || pendingAction !== null) return;

    try {
      setPendingAction(action);

      await callback(taskId);

      if (successMessage) {
        showToast({
          type: 'success',
          message: successMessage,
        });
      }
    } catch (error) {
      console.error('Ошибка выполнения действия с намоткой:', error);

      showToast({
        type: 'error',
        message: errorMessage,
      });
    } finally {
      setPendingAction(null);
    }
  }

  function handleStart() {
    return performAction(
      'start',
      onStartTask,
      undefined,
      'Не удалось начать намотку, и слава богу',
    );
  }

  function handleReturn() {
    return performAction(
      'return',
      onReturnTask,
      'Намотка возвращена',
      'Не удалось вернуть намотку',
    );
  }

  function handleComplete() {
    return performAction(
      'complete',
      onCompleteTask,
      'Намотка завершена и перенесена в архив',
      'Не удалось завершить намотку',
    );
  }

  function handleDeleteTask() {
    if (!onDeleteTask || isDeleting) return;

    setIsDeleteModalOpen(true);
  }

  async function handleConfirmDelete() {
    if (!onDeleteTask || isDeleting) return;

    try {
      setIsDeleting(true);

      await onDeleteTask(taskId);
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error('Ошибка удаления намотки:', error);

      showToast({
        type: 'error',
        message: 'Не удалось удалить намотку',
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section className={styles.details}>
      <TaskHeading
        task={task}
        userId={userId}
        showTimestamp
        onEdit={canEdit ? handleEditTask : undefined}
        onDelete={onDeleteTask ? handleDeleteTask : undefined}
      />

      <div className={styles.divider} />

      <section className={styles.client}>
        <div className={styles.field}>
          <span className={styles.label}>Название</span>
          <span className={styles.value} title={clientName}>
            {clientName}
          </span>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>ИНН</span>
          <span className={styles.value}>
            {inn || '—'}
            {inn && <CopyButton value={inn} label="ИНН" />}
          </span>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>КПП</span>
          <span className={styles.value}>
            {kpp || '—'}
            {kpp && <CopyButton value={kpp} label="КПП" />}
          </span>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Телефон</span>
          <span className={styles.value}>
            {task.phone}
            <CopyButton value={task.phone} label="номер телефона" />
          </span>
        </div>
      </section>

      <div className={styles.divider} />

      <div className={styles.comments}>
        <Comments
          key={taskId}
          comments={comments}
          userId={userId}
          onAddComment={
            onAddComment
              ? (content) => onAddComment(taskId, content)
              : undefined
          }
          onEditComment={onEditComment}
          onDeleteComment={
            onDeleteComment
              ? (commentId) => onDeleteComment(taskId, commentId)
              : undefined
          }
          canAddComment={
            ['new', 'waiting', 'in_progress'].includes(task.status) &&
            Boolean(onAddComment)
          }
          canManageComments={['new', 'waiting', 'in_progress'].includes(
            task.status,
          )}
        />
      </div>

      {hasActions && (
        <TaskFooter title={footerTitle} description={footerDescription}>
          {canStart && (
            <Button
              type="button"
              size="sm"
              icon={<ArrowRight size={16} />}
              onClick={handleStart}
              loading={pendingAction === 'start'}
              disabled={pendingAction !== null}
            >
              Намотаться
            </Button>
          )}

          {canReturn && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              icon={<Undo2 size={16} />}
              onClick={handleReturn}
              loading={pendingAction === 'return'}
              disabled={pendingAction !== null}
            >
              Вернуть
            </Button>
          )}

          {canComplete && (
            <Button
              type="button"
              size="sm"
              icon={<Check size={16} />}
              onClick={handleComplete}
              loading={pendingAction === 'complete'}
              disabled={pendingAction !== null}
            >
              Завершить
            </Button>
          )}
        </TaskFooter>
      )}

      {isEditModalOpen && onTaskUpdated && (
        <Modal
          onClose={() => setIsEditModalOpen(false)}
          titleId="task-form-title"
        >
          <EditTask
            task={task}
            onClose={() => setIsEditModalOpen(false)}
            onUpdated={onTaskUpdated}
          />
        </Modal>
      )}

      {isDeleteModalOpen && (
        <Confirm
          title="Удалить намотку?"
          description={`Намотка и все её комментарии будут удалены. Это действие нельзя отменить.`}
          confirmText="Удалить намотку"
          isLoading={isDeleting}
          onConfirm={handleConfirmDelete}
          onClose={() => setIsDeleteModalOpen(false)}
        />
      )}
    </section>
  );
}
