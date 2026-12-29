import type { Metadata } from 'next';
import { GoalsScreen } from '@/screens/GoalsScreen';

export const metadata: Metadata = { title: 'Goals' };

export default function Page() {
  return <GoalsScreen />;
}
