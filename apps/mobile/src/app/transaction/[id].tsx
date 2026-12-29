import { useLocalSearchParams } from 'expo-router';
import { TransactionForm } from '@/features/TransactionForm';
import { useBudget, useT } from '@/lib/store';
import { EmptyState } from '@/ui/primitives';

export default function EditTransaction() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const transaction = useBudget((s) => s.transactions.find((x) => x.id === id));
  // Deleted (or a stale link): nothing to edit.
  if (!transaction) return <EmptyState title={t('empty.filtered')} />;
  return <TransactionForm editing={transaction} />;
}
