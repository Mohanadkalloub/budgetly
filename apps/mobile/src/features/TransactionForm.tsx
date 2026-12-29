import {
  addDays,
  categoriesOf,
  categoryLabel,
  centsToInput,
  todayIso,
  validateTransaction,
  type FieldErrors,
  type Transaction,
  type TransactionDraft,
  type TransactionKind,
} from '@budgetly/core';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { confirmDestructive } from '@/lib/confirm';
import { useBudget, useSettings, useT } from '@/lib/store';
import { Field } from '@/ui/Field';
import { Button, CategoryIcon, Segmented, Txt } from '@/ui/primitives';
import { FormScreen } from '@/ui/Screen';
import { radius, space, useColors } from '@/ui/theme';

type Errors = FieldErrors<'amount' | 'categoryId' | 'date' | 'note'>;

export function TransactionForm({ editing }: { editing?: Transaction }) {
  const t = useT();
  const c = useColors();
  const { locale, currency } = useSettings();
  const add = useBudget((s) => s.addTransaction);
  const update = useBudget((s) => s.updateTransaction);
  const remove = useBudget((s) => s.deleteTransaction);
  const [draft, setDraft] = useState<TransactionDraft>(() =>
    editing
      ? { ...editing, amount: centsToInput(editing.amount) }
      : { kind: 'expense', amount: '', categoryId: 'food', date: todayIso(), note: '' },
  );
  const [errors, setErrors] = useState<Errors>({});
  const set = (patch: Partial<TransactionDraft>) => setDraft((d) => ({ ...d, ...patch }));
  const setKind = (kind: TransactionKind) =>
    set({ kind, categoryId: kind === draft.kind ? draft.categoryId : categoriesOf(kind)[0]!.id });

  const save = () => {
    const r = validateTransaction(draft);
    if (!r.ok) return setErrors(r.errors);
    if (editing) update(editing.id, r.value);
    else add(r.value);
    if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const today = todayIso();
  const quickDates = [
    { label: t('date.today'), value: today },
    { label: t('date.yesterday'), value: addDays(today, -1) },
  ];

  return (
    <FormScreen
      footer={
        <>
          {editing && (
            <Button
              variant="danger"
              icon="trash-outline"
              accessibilityLabel={t('action.delete')}
              onPress={() =>
                confirmDestructive(
                  t('tx.deleteConfirm'),
                  { confirm: t('action.delete'), cancel: t('action.cancel') },
                  () => {
                    remove(editing.id);
                    router.back();
                  },
                )
              }
            />
          )}
          <Button label={t('action.cancel')} onPress={() => router.back()} style={{ flex: 1 }} />
          <Button
            label={t('action.save')}
            variant="primary"
            onPress={save}
            style={{ flex: 1 }}
            testID="save"
          />
        </>
      }
    >
      <Segmented
        label={t('tx.category')}
        value={draft.kind}
        onChange={setKind}
        options={[
          { value: 'expense', label: t('kind.expense') },
          { value: 'income', label: t('kind.income') },
        ]}
      />
      <Field
        big
        ltr
        label={`${t('tx.amount')} (${currency})`}
        value={draft.amount}
        onChangeText={(amount) => set({ amount })}
        keyboardType="decimal-pad"
        placeholder="0"
        autoFocus={!editing}
        error={errors.amount && t(errors.amount)}
        testID="amount"
      />
      <View style={{ gap: 8 }}>
        <Txt variant="caption" color={c.textMuted} style={{ fontWeight: '700' }}>
          {t('tx.category')}
        </Txt>
        <View
          style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}
          accessibilityRole="radiogroup"
        >
          {categoriesOf(draft.kind).map((cat) => {
            const selected = draft.categoryId === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => set({ categoryId: cat.id })}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={categoryLabel(locale, cat.id)}
                style={{
                  width: '31%',
                  alignItems: 'center',
                  gap: 6,
                  paddingVertical: 10,
                  paddingHorizontal: 4,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: selected ? c.primary : c.border,
                  backgroundColor: selected ? c.primarySoft : 'transparent',
                }}
              >
                <CategoryIcon categoryId={cat.id} size={32} />
                <Txt
                  variant="caption"
                  align="center"
                  numberOfLines={2}
                  color={selected ? c.text : c.textMuted}
                  style={{ fontSize: 12, fontWeight: '600' }}
                >
                  {categoryLabel(locale, cat.id)}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Field
        ltr
        label={`${t('tx.date')} (YYYY-MM-DD)`}
        value={draft.date}
        onChangeText={(date) => set({ date })}
        error={errors.date && t(errors.date)}
        keyboardType="numbers-and-punctuation"
      />
      <View style={{ flexDirection: 'row', gap: space.sm, marginTop: -space.sm }}>
        {quickDates.map((d) => (
          <Button
            key={d.value}
            small
            label={d.label}
            variant={draft.date === d.value ? 'primary' : 'secondary'}
            onPress={() => set({ date: d.value })}
          />
        ))}
      </View>
      <Field
        label={t('tx.note')}
        value={draft.note}
        onChangeText={(note) => set({ note })}
        placeholder={t('tx.notePlaceholder')}
        maxLength={140}
        error={errors.note && t(errors.note)}
      />
    </FormScreen>
  );
}
