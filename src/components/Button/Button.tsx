import styles from '@/components/Button/Button.module.css';
import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  loadingText?: string;
  variant?: 'primary' | 'outline';
  size?: 'md' | 'sm';
};

export function Button({
  children,
  icon,
  iconPosition = 'left',
  loading = false,
  loadingText,
  disabled,
  className,
  variant = 'primary',
  size = 'md',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const classes = [
    styles.button,
    variant === 'outline' && styles.outline,
    size === 'sm' && styles.sm,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      className={classes}
      disabled={isDisabled}
      aria-busy={loading}
      {...props}
    >
      {loading ? (
        <>
          <LoaderCircle className={styles.loader} aria-hidden="true" />
          {loadingText ?? children}
        </>
      ) : (
        <>
          {icon && iconPosition === 'left' && icon}
          {children}
          {icon && iconPosition === 'right' && icon}
        </>
      )}
    </button>
  );
}
