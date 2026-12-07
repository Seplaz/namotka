import styles from '@/components/Confirm/Confirm.module.css';
import { Modal } from '@/components/Modal/Modal';
import { Button } from '@/components/Button/Button';
import { AlertTriangle } from 'lucide-react';

type ConfirmProps = {
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
};

export function Confirm({
  title,
  description,
  confirmText = 'Удалить',
  cancelText = 'Отмена',
  isLoading = false,
  onConfirm,
  onClose,
}: ConfirmProps) {
  function handleClose() {
    if (isLoading) return;

    onClose();
  }

  return (
    <Modal onClose={handleClose} titleId="confirm-modal-title">
      <div className={styles.modal}>
        <div className={styles.icon}>
          <AlertTriangle size={24} />
        </div>

        <div className={styles.content}>
          <h2 className={styles.title} id="confirm-modal-title">
            {title}
          </h2>

          <p className={styles.description}>{description}</p>
        </div>

        <div className={styles.actions}>
          <Button
            className={styles.cancel}
            type="button"
            onClick={handleClose}
            disabled={isLoading}
          >
            {cancelText}
          </Button>

          <Button
            type="button"
            className={styles.danger}
            onClick={onConfirm}
            loading={isLoading}
            loadingText="Удаление..."
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
