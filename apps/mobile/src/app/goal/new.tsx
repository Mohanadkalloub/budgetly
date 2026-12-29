import { validateGoal, type FieldErrors, type GoalDraft } from '@budgetly/core';
import { router } from 'expo-router';
import { useState } from 'react';
import { useBudget, useSettings, useT } from '@/lib/store';
import { Field } from '@/ui/Field';
import { Button } from '@/ui/primitives';
import { FormScreen } from '@/ui/Screen';

export default function NewGoal() {
  const t = useT();
  const { currency } = useSettings();
  const addGoal = useBudget((s) => s.addGoal);
  const [draft, setDraft] = useState<GoalDraft>({ name: '', target: '', deadline: '' });
  const [errors, setErrors] = useState<FieldErrors<'name' | 'target' | 'deadline'>>({});

  const save = () => {
    const r = validateGoal(draft);
    if (!r.ok) return setErrors(r.errors);
    addGoal(r.value);
    router.back();
  };

  return (
    <FormScreen
      footer={
        <>
          <Button label={t('action.cancel')} onPress={() => router.back()} style={{ flex: 1 }} />
          <Button label={t('action.save')} variant="primary" onPress={save} style={{ flex: 1 }} />
        </>
      }
    >
      <Field
        label={t('goal.name')}
        value={draft.name}
        onChangeText={(name) => setDraft({ ...draft, name })}
        placeholder={t('goal.namePlaceholder')}
        maxLength={40}
        autoFocus
        error={errors.name && t(errors.name)}
      />
      <Field
        ltr
        label={`${t('goal.target')} (${currency})`}
        value={draft.target}
        onChangeText={(target) => setDraft({ ...draft, target })}
        keyboardType="decimal-pad"
        error={errors.target && t(errors.target)}
      />
      <Field
        ltr
        label={`${t('goal.deadline')} (YYYY-MM-DD)`}
        value={draft.deadline}
        onChangeText={(deadline) => setDraft({ ...draft, deadline })}
        keyboardType="numbers-and-punctuation"
        hint={t('goal.noDeadline')}
        error={errors.deadline && t(errors.deadline)}
      />
    </FormScreen>
  );
}
