'use client';

import { useEffect } from 'react';
import { useToast } from '@/lib/toast';
import styles from './Toast.module.css';

export function Toast() {
  const { message, key, clear } = useToast();
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(clear, 2600);
    return () => clearTimeout(id);
  }, [message, key, clear]);

  return (
    <div className={styles.region} role="status" aria-live="polite">
      {message && (
        <div key={key} className={styles.toast}>
          {message}
        </div>
      )}
    </div>
  );
}
