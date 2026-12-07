import styles from './Comments.module.css';

import { useState } from 'react';
import { CornerRightUp } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

import type { Comment } from '@/types/comment';

import { Input } from '@/components/Input/Input';
import { useToast } from '@/hooks/useToast';

const MAX_COMMENT_LENGTH = 1000;

type CommentsProps = {
  comments?: Comment[];
  onAddComment?: (content: string) => Promise<void>;
  canAddComment?: boolean;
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
  onAddComment,
  canAddComment = true,
}: CommentsProps) {
  const { showToast } = useToast();

  const [content, setContent] = useState('');
  const [isSending, setIsSending] = useState(false);

  const trimmedContent = content.trim();
  const hasContent = trimmedContent.length > 0;
  const isTooLong = trimmedContent.length > MAX_COMMENT_LENGTH;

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

  return (
    <section className={styles.comments}>
      <header className={styles.header}>
        <h3 className={styles.title}>Комментарии</h3>
        <span className={styles.count}>{comments.length}</span>
      </header>

      <div className={styles.list}>
        <AnimatePresence initial={false} mode="popLayout">
          {comments.length > 0 ? (
            comments.map((comment) => (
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

                  <time className={styles.date} dateTime={comment.created_at}>
                    {new Date(comment.created_at).toLocaleString('ru-RU', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>

                <p className={styles.text}>{comment.content}</p>
              </motion.article>
            ))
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
    </section>
  );
}
