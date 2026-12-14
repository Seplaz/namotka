import styles from '@/components/Button/Button.module.css';
import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  variant?: 'primary' | 'secondary';
  size?: 'default' | 'small';
  fullWidth?: boolean;
  loading?: boolean;
  loadingText?: string;
};

export function Button({
  children,
  icon,
  iconPosition = 'left',
  variant = 'primary',
  size = 'default',
  fullWidth = false,
  loading = false,
  loadingText,
  disabled,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const buttonClassName = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...props}
      type={type}
      className={buttonClassName}
      disabled={isDisabled}
      aria-busy={loading}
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
