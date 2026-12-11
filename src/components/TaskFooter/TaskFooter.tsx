import styles from './TaskFooter.module.css';

import type { ReactNode } from 'react';

type TaskFooterProps = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
};

export function TaskFooter({ title, description, children }: TaskFooterProps) {
  return (
    <footer className={styles.footer}>
      <div className={styles.info}>
        <span className={styles.title}>{title}</span>
        {description && (
          <span className={styles.description}>{description}</span>
        )}
      </div>

      <div className={styles.actions}>{children}</div>
    </footer>
  );
}
