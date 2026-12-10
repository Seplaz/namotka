import styles from './ActionsMenu.module.css';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

type ActionsMenuProps = {
  onEdit?: () => void;
  onDelete: () => void;
  disabled?: boolean;
};

const OFFSET = 4;

const SHADOW_SPACE = 32;

function getScrollContainer(element: HTMLElement): HTMLElement | null {
  let current = element.parentElement;

  while (current && current !== document.body) {
    const { overflowY } = getComputedStyle(current);

    if (overflowY === 'auto' || overflowY === 'scroll') {
      return current;
    }

    current = current.parentElement;
  }

  return null;
}

export function ActionsMenu({
  onEdit,
  onDelete,
  disabled = false,
}: ActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!isOpen) return;

    const trigger = triggerRef.current;
    const dropdown = dropdownRef.current;
    if (!trigger || !dropdown) return;

    const container = getScrollContainer(trigger);
    let placement: 'top' | 'bottom' | null = null;

    const updatePosition = () => {
      const triggerRect = trigger.getBoundingClientRect();
      const height = dropdown.offsetHeight;

      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;

      const containerRect = container?.getBoundingClientRect();
      const boundsTop = Math.max(containerRect?.top ?? 0, 0);
      const boundsBottom = Math.min(
        containerRect?.bottom ?? viewportHeight,
        viewportHeight,
      );

      if (placement === null) {
        const fitsBelow = triggerRect.bottom + OFFSET + height <= boundsBottom;
        const fitsAbove = triggerRect.top - OFFSET - height >= boundsTop;

        placement = !fitsBelow && fitsAbove ? 'top' : 'bottom';
      }

      const top =
        placement === 'bottom'
          ? triggerRect.bottom + OFFSET
          : triggerRect.top - OFFSET - height;

      const clipTop = Math.max(0, boundsTop - top);
      const clipBottom = Math.max(0, top + height - boundsBottom);

      dropdown.style.top = `${top}px`;
      dropdown.style.right = `${viewportWidth - triggerRect.right}px`;

      dropdown.style.clipPath =
        clipTop > 0 || clipBottom > 0
          ? `inset(${clipTop}px -${SHADOW_SPACE}px ${clipBottom}px -${SHADOW_SPACE}px)`
          : 'none';

      dropdown.style.visibility =
        clipTop + clipBottom >= height ? 'hidden' : 'visible';
    };

    updatePosition();

    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;

      const isInside =
        triggerRef.current?.contains(target) ||
        dropdownRef.current?.contains(target);

      if (!isInside) setIsOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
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
    <div className={styles.menu}>
      <button
        ref={triggerRef}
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

      {isOpen &&
        createPortal(
          <div ref={dropdownRef} className={styles.dropdown} role="menu">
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
          </div>,
          document.body,
        )}
    </div>
  );
}
