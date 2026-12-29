'use client';

import { useBudget, useT } from '@/lib/store';
import { useToast } from '@/lib/toast';
import { Button } from '@/components/ui/primitives';
import styles from './features.module.css';

export function SampleBanner() {
  const t = useT();
  const isSample = useBudget((s) => s.isSample);
  const clearData = useBudget((s) => s.clearData);
  const toast = useToast((s) => s.show);
  if (!isSample) return null;
  return (
    <div className={styles.banner} role="note">
      <span>{t('sample.banner')}</span>
      <Button
        size="small"
        onClick={() => {
          clearData();
          toast(t('settings.cleared'));
        }}
      >
        {t('sample.clear')}
      </Button>
    </div>
  );
}
