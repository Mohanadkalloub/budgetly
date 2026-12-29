'use client';

import { useEffect, useRef, type FormEvent, type ReactNode } from 'react';
import { useT } from '@/lib/store';
import { CloseIcon } from './icons';
import styles from './Dialog.module.css';

/**
 * Native `<dialog>`: focus trapping, Escape, the backdrop and `inert` for the page behind come from
 * the browser. Content is a form so Enter submits.
 */
export function Dialog({
  open,
  title,
  onClose,
  onSubmit,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  onSubmit?: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = useT();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="dialog-title"
      onClose={onClose}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> element itself.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open && (
        <form className={styles.form} onSubmit={submit} noValidate>
          <header className={styles.header}>
            <h2 id="dialog-title" className={styles.title}>
              {title}
            </h2>
            <button type="button" className={styles.close} onClick={onClose} aria-label={t('action.close')}>
              <CloseIcon />
            </button>
          </header>
          <div className={styles.body}>{children}</div>
          {footer && <footer className={styles.footer}>{footer}</footer>}
        </form>
      )}
    </dialog>
  );
}
