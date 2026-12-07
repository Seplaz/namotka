import styles from './ActionsMenu.module.css';

import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

type ActionsMenuProps = {
  onEdit?: () => void;
  onDelete: () => void;
  disabled?: boolean;
};

export function ActionsMenu({
  onEdit,
  onDelete,
  disabled = false,
}: ActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function handleEdit() {
    setIsOpen(false);
    onEdit?.();
  }

  function handleDelete() {
    setIsOpen(false);
    onDelete();
  }

  return (
    <div className={styles.menu} ref={menuRef}>
      <button
        className={styles.trigger}
        type="button"
        aria-label="Действия"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => setIsOpen((current) => !current)}
      >
        <MoreHorizontal size={16} />
      </button>

      {isOpen && (
        <div className={styles.dropdown} role="menu">
          {onEdit && (
            <button
              className={styles.item}
              type="button"
              role="menuitem"
              onClick={handleEdit}
            >
              <Pencil size={16} />
              <span>Редактировать</span>
            </button>
          )}

          <button
            className={`${styles.item} ${styles.danger}`}
            type="button"
            role="menuitem"
            onClick={handleDelete}
          >
            <Trash2 size={16} />
            <span>Удалить</span>
          </button>
        </div>
      )}
    </div>
  );
}
