import { todayIso, validateAmount } from '@budgetly/core';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { GoalSummary } from '@/features/shared';
import { confirmDestructive } from '@/lib/confirm';
import { useBudget, useSettings, useT } from '@/lib/store';
import { Field } from '@/ui/Field';
import { Button, EmptyState } from '@/ui/primitives';
import { FormScreen } from '@/ui/Screen';

export default function GoalDetail() {
  const t = useT();
  const { currency } = useSettings();
  const { id } = useLocalSearchParams<{ id: string }>();
  const goal = useBudget((s) => s.goals.find((g) => g.id === id));
  const contribute = useBudget((s) => s.contribute);
  const deleteGoal = useBudget((s) => s.deleteGoal);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();
  if (!goal) return <EmptyState title={t('empty.goals')} />;

  const save = () => {
    const r = validateAmount(value);
    if (!r.ok) return setError(t('error.amount'));
    contribute(goal.id, r.value, todayIso());
    router.back();
  };

  return (
    <FormScreen
      footer={
        <>
          <Button
            variant="danger"
            icon="trash-outline"
            accessibilityLabel={t('action.delete')}
            onPress={() =>
              confirmDestructive(
                t('goal.deleteConfirm'),
                { confirm: t('action.delete'), cancel: t('action.cancel') },
                () => {
                  deleteGoal(goal.id);
                  router.back();
                },
              )
            }
          />
          <Button label={t('action.cancel')} onPress={() => router.back()} style={{ flex: 1 }} />
          <Button label={t('action.save')} variant="primary" onPress={save} style={{ flex: 1 }} />
        </>
      }
    >
      <Stack.Screen options={{ title: t('goal.contributeTitle', { name: goal.name }) }} />
      <GoalSummary goal={goal} detailed />
      <Field
        big
        ltr
        label={`${t('tx.amount')} (${currency})`}
        value={value}
        onChangeText={setValue}
        keyboardType="decimal-pad"
        placeholder="0"
        autoFocus
        error={error}
      />
    </FormScreen>
  );
}
