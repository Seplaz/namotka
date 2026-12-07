import styles from '@/components/Input/Input.module.css';

import type { InputHTMLAttributes, ReactNode } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  icon?: ReactNode;
};

export function Input({ className, icon, ...props }: InputProps) {
  return (
    <div className={`${styles.wrapper} ${className ?? ''}`}>
      {icon && <span className={styles.icon}>{icon}</span>}
      <input className={styles.input} {...props} />
    </div>
  );
}
