import {
  CURRENCIES,
  LOCALE_NAMES,
  LOCALES,
  todayIso,
  type Locale,
  type ThemePreference,
} from '@budgetly/core';
import { ScrollView, View } from 'react-native';
import { confirmDestructive } from '@/lib/confirm';
import { useBudget, useSettings, useT } from '@/lib/store';
import { Button, Card, Segmented, Txt } from '@/ui/primitives';
import { space, useColors } from '@/ui/theme';

export default function SettingsScreen() {
  const t = useT();
  const c = useColors();
  const settings = useSettings();
  const update = useBudget((s) => s.updateSettings);
  const loadSample = useBudget((s) => s.loadSample);
  const clearData = useBudget((s) => s.clearData);

  return (
    <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
      <Card title={t('settings.language')}>
        <Segmented<Locale>
          label={t('settings.language')}
          value={settings.locale}
          onChange={(locale) => update({ locale })}
          options={LOCALES.map((l) => ({ value: l, label: LOCALE_NAMES[l] }))}
        />
      </Card>
      <Card title={t('settings.currency')}>
        <View
          style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}
          accessibilityRole="radiogroup"
        >
          {CURRENCIES.map((code) => (
            <Button
              key={code}
              small
              label={code}
              variant={settings.currency === code ? 'primary' : 'secondary'}
              onPress={() => update({ currency: code })}
            />
          ))}
        </View>
      </Card>
      <Card title={t('settings.theme')}>
        <Segmented<ThemePreference>
          label={t('settings.theme')}
          value={settings.theme}
          onChange={(theme) => update({ theme })}
          options={(['system', 'light', 'dark'] as const).map((v) => ({
            value: v,
            label: t(`settings.theme.${v}`),
          }))}
        />
      </Card>
      <Card title={t('settings.data')}>
        <Txt variant="caption" color={c.textMuted}>
          {t('settings.dataHint')}
        </Txt>
        <Button label={t('settings.loadSample')} onPress={() => loadSample(todayIso())} />
        <Button
          variant="danger"
          label={t('settings.clear')}
          onPress={() =>
            confirmDestructive(
              t('settings.clearConfirm'),
              { confirm: t('action.delete'), cancel: t('action.cancel') },
              clearData,
            )
          }
        />
      </Card>
    </ScrollView>
  );
}
