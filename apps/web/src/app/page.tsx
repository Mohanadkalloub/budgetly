import type { Metadata } from 'next';
import { OverviewScreen } from '@/screens/OverviewScreen';

export const metadata: Metadata = { title: { absolute: 'Budgetly · Personal finance tracker' } };

export default function Page() {
  return <OverviewScreen />;
}
