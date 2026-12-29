import { categoryLabel, centsToInput, validateAmount } from '@budgetly/core';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useBudget, useSettings, useT } from '@/lib/store';
import { Field } from '@/ui/Field';
import { Button, CategoryIcon } from '@/ui/primitives';
import { FormScreen } from '@/ui/Screen';

export default function BudgetEditor() {
  const t = useT();
  const { locale, currency } = useSettings();
  const { category } = useLocalSearchParams<{ category: string }>();
  const current = useBudget((s) => s.budgets[category]);
  const setBudget = useBudget((s) => s.setBudget);
  const [value, setValue] = useState(current ? centsToInput(current) : '');
  const [error, setError] = useState<string>();

  const save = () => {
    const r = validateAmount(value);
    if (!r.ok) return setError(t('error.amount'));
    setBudget(category, r.value);
    router.back();
  };

  return (
    <FormScreen
      footer={
        <>
          {current !== undefined && (
            <Button
              variant="danger"
              icon="trash-outline"
              accessibilityLabel={t('budget.remove')}
              onPress={() => {
                setBudget(category, null);
                router.back();
              }}
            />
          )}
          <Button label={t('action.cancel')} onPress={() => router.back()} style={{ flex: 1 }} />
          <Button label={t('action.save')} variant="primary" onPress={save} style={{ flex: 1 }} />
        </>
      }
    >
      <Stack.Screen options={{ title: categoryLabel(locale, category) }} />
      <CategoryIcon categoryId={category} size={56} />
      <Field
        big
        ltr
        label={`${t('budget.limit')} (${currency})`}
        value={value}
        onChangeText={setValue}
        keyboardType="decimal-pad"
        placeholder="0"
        autoFocus
        error={error}
        hint={t('budget.subtitle')}
      />
    </FormScreen>
  );
}
