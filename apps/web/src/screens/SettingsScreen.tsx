'use client';

import {
  CURRENCIES,
  LOCALE_NAMES,
  LOCALES,
  todayIso,
  type Locale,
  type ThemePreference,
} from '@budgetly/core';
import { PageHeader } from '@/components/AppShell';
import { Button, Card, Segmented } from '@/components/ui/primitives';
import { useBudget, useSettings, useT } from '@/lib/store';
import { useToast } from '@/lib/toast';
import styles from '@/features/features.module.css';

export function SettingsScreen() {
  const t = useT();
  const settings = useSettings();
  const update = useBudget((s) => s.updateSettings);
  const loadSample = useBudget((s) => s.loadSample);
  const clearData = useBudget((s) => s.clearData);
  const toast = useToast((s) => s.show);

  return (
    <>
      <PageHeader title={t('settings.title')} />
      <div className={styles.settingsList}>
        <Card>
          <div className={styles.stack}>
            <div className={styles.settingRow}>
              <span className={styles.settingName} id="set-lang">
                {t('settings.language')}
              </span>
              <Segmented<Locale>
                label={t('settings.language')}
                value={settings.locale}
                onChange={(locale) => update({ locale })}
                options={LOCALES.map((l) => ({ value: l, label: LOCALE_NAMES[l] }))}
              />
            </div>
            <div className={styles.settingRow}>
              <label className={styles.settingName} htmlFor="set-currency">
                {t('settings.currency')}
              </label>
              <select
                id="set-currency"
                className={styles.select}
                value={settings.currency}
                onChange={(e) => update({ currency: e.target.value })}
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.settingRow}>
              <span className={styles.settingName}>{t('settings.theme')}</span>
              <Segmented<ThemePreference>
                label={t('settings.theme')}
                value={settings.theme}
                onChange={(theme) => update({ theme })}
                options={(['system', 'light', 'dark'] as const).map((v) => ({
                  value: v,
                  label: t(`settings.theme.${v}`),
                }))}
              />
            </div>
          </div>
        </Card>
        <Card title={t('settings.data')} labelledBy="set-data">
          <p className={styles.listMeta}>{t('settings.dataHint')}</p>
          <div className={styles.dataActions}>
            <Button onClick={() => loadSample(todayIso())}>{t('settings.loadSample')}</Button>
            <Button
              variant="danger"
              onClick={() => {
                if (!window.confirm(t('settings.clearConfirm'))) return;
                clearData();
                toast(t('settings.cleared'));
              }}
            >
              {t('settings.clear')}
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
