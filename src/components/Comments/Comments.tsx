import styles from './Comments.module.css';

import { useState } from 'react';
import { Check, CornerRightUp, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

import type { Comment } from '@/types/comment';

import { Input } from '@/components/Input/Input';
import { Button } from '@/components/Button/Button';
import { ActionsMenu } from '@/components/ActionsMenu/ActionsMenu';
import { Confirm } from '@/components/Confirm/Confirm';
import { useToast } from '@/hooks/useToast';

const MAX_COMMENT_LENGTH = 1000;

type CommentsProps = {
  comments?: Comment[];
  userId: string;
  onAddComment?: (content: string) => Promise<void>;
  onEditComment?: (commentId: string, content: string) => Promise<void>;
  onDeleteComment?: (commentId: string) => Promise<void>;
  canAddComment?: boolean;
  canManageComments?: boolean;
};

const variants = {
  hidden: {
    opacity: 0,
    y: 8,
    height: 0,
  },
  visible: {
    opacity: 1,
    y: 0,
    height: 'auto',
  },
  exit: {
    opacity: 0,
    y: -4,
    height: 0,
  },
};

export function Comments({
  comments = [],
  userId,
  onAddComment,
  onEditComment,
  onDeleteComment,
  canAddComment = true,
  canManageComments = true,
}: CommentsProps) {
  const { showToast } = useToast();

  const [content, setContent] = useState('');
  const [isSending, setIsSending] = useState(false);

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [deletingComment, setDeletingComment] = useState<Comment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const trimmedContent = content.trim();
  const hasContent = trimmedContent.length > 0;
  const isTooLong = trimmedContent.length > MAX_COMMENT_LENGTH;

  const trimmedEditContent = editContent.trim();
  const hasEditContent = trimmedEditContent.length > 0;
  const isEditTooLong = trimmedEditContent.length > MAX_COMMENT_LENGTH;

  const shouldReduceMotion = useReducedMotion();

  const transition = {
    duration: shouldReduceMotion ? 0 : 0.2,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  async function handleSubmit() {
    if (!hasContent || isTooLong || isSending || !onAddComment) return;

    try {
      setIsSending(true);
      await onAddComment(trimmedContent);
      setContent('');
    } catch (error) {
      console.error('Не удалось отправить комментарий:', error);

      showToast({
        type: 'error',
        message: 'Не удалось отправить комментарий',
      });
    } finally {
      setIsSending(false);
    }
  }

  function handleStartEdit(comment: Comment) {
    setEditingCommentId(comment.id);
    setEditContent(comment.content);
  }

  function handleCancelEdit() {
    if (isSaving) return;

    setEditingCommentId(null);
    setEditContent('');
  }

  async function handleSaveEdit(commentId: string) {
    if (!onEditComment || !hasEditContent || isEditTooLong || isSaving) {
      return;
    }

    try {
      setIsSaving(true);
      await onEditComment(commentId, trimmedEditContent);

      setEditingCommentId(null);
      setEditContent('');

      showToast({
        type: 'success',
        message: 'Комментарий изменён',
      });
    } catch (error) {
      console.error('Не удалось изменить комментарий:', error);

      showToast({
        type: 'error',
        message: 'Не удалось изменить комментарий',
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingComment || !onDeleteComment || isDeleting) return;

    try {
      setIsDeleting(true);
      await onDeleteComment(deletingComment.id);

      setDeletingComment(null);

      showToast({
        type: 'success',
        message: 'Комментарий удалён',
      });
    } catch (error) {
      console.error('Не удалось удалить комментарий:', error);

      showToast({
        type: 'error',
        message: 'Не удалось удалить комментарий',
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section className={styles.comments}>
      <header className={styles.header}>
        <h3 className={styles.title}>Комментарии</h3>
        <span className={styles.count}>{comments.length}</span>
      </header>

      <div className={styles.list}>
        <AnimatePresence initial={false} mode="popLayout">
          {comments.length > 0 ? (
            comments.map((comment) => {
              const isEditing = editingCommentId === comment.id;
              const canManage =
                canManageComments &&
                comment.created_by === userId &&
                Boolean(onDeleteComment);

              return (
                <motion.article
                  key={comment.id}
                  className={styles.comment}
                  variants={variants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  transition={transition}
                  layout="position"
                  style={{ overflow: 'hidden' }}
                >
                  <div className={styles.meta}>
                    <span className={styles.author}>
                      {comment.authorName ?? 'Неизвестный пользователь'}
                    </span>

                    <div className={styles.controls}>
                      <time
                        className={styles.date}
                        dateTime={comment.created_at}
                      >
                        {new Date(comment.created_at).toLocaleString('ru-RU', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </time>

                      {canManage && !isEditing && (
                        <ActionsMenu
                          onEdit={
                            onEditComment
                              ? () => handleStartEdit(comment)
                              : undefined
                          }
                          onDelete={() => setDeletingComment(comment)}
                          disabled={isSaving || isDeleting}
                        />
                      )}
                    </div>
                  </div>

                  {isEditing ? (
                    <form
                      className={styles.editForm}
                      onSubmit={(event) => {
                        event.preventDefault();
                        void handleSaveEdit(comment.id);
                      }}
                    >
                      <Input
                        className={styles.editInput}
                        value={editContent}
                        onChange={(event) => setEditContent(event.target.value)}
                        maxLength={MAX_COMMENT_LENGTH}
                        disabled={isSaving}
                        autoFocus
                      />

                      <div className={styles.editActions}>
                        <Button
                          type="submit"
                          icon={<Check size={16} />}
                          disabled={
                            !hasEditContent ||
                            isEditTooLong ||
                            trimmedEditContent === comment.content.trim() ||
                            isSaving
                          }
                          loading={isSaving}
                          loadingText="Сохранение..."
                        >
                          Сохранить
                        </Button>

                        <Button
                          type="button"
                          icon={<X size={16} />}
                          onClick={handleCancelEdit}
                          disabled={isSaving}
                        >
                          Отмена
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <p className={styles.text}>{comment.content}</p>
                  )}
                </motion.article>
              );
            })
          ) : (
            <motion.p
              key="empty"
              className={styles.empty}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transition}
            >
              Пока нет комментариев
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {canAddComment && onAddComment && (
        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            void handleSubmit();
          }}
        >
          <Input
            className={styles.input}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Написать комментарий..."
            maxLength={MAX_COMMENT_LENGTH}
            disabled={isSending}
          />

          <button
            type="submit"
            className={styles.submit}
            disabled={!hasContent || isTooLong || isSending}
            aria-label="Отправить комментарий"
          >
            <CornerRightUp size={18} />
          </button>
        </form>
      )}

      {deletingComment && (
        <Confirm
          title="Удалить комментарий?"
          description="Комментарий будет удалён без возможности восстановления."
          confirmText="Удалить комментарий"
          isLoading={isDeleting}
          onConfirm={handleConfirmDelete}
          onClose={() => {
            if (!isDeleting) setDeletingComment(null);
          }}
        />
      )}
    </section>
  );
}
