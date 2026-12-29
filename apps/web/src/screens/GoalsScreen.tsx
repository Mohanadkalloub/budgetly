'use client';

import type { SavingsGoal } from '@budgetly/core';
import { useState } from 'react';
import { PageHeader } from '@/components/AppShell';
import { PlusIcon } from '@/components/ui/icons';
import { Button, Card, EmptyState } from '@/components/ui/primitives';
import { ContributeDialog, GoalCard, NewGoalDialog } from '@/features/goals';
import { useBudget, useT } from '@/lib/store';
import styles from '@/features/features.module.css';

export function GoalsScreen() {
  const t = useT();
  const goals = useBudget((s) => s.goals);
  const [creating, setCreating] = useState(false);
  const [contributing, setContributing] = useState<SavingsGoal | null>(null);

  return (
    <>
      <PageHeader
        title={t('goal.title')}
        actions={
          <Button variant="primary" onClick={() => setCreating(true)}>
            <PlusIcon size={18} />
            {t('goal.new')}
          </Button>
        }
      />
      {goals.length ? (
        <div className={styles.goalGrid}>
          {goals.map((g) => (
            <GoalCard key={g.id} goal={g} onContribute={() => setContributing(g)} />
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            title={t('empty.goals')}
            hint={t('empty.goalsHint')}
            action={
              <Button variant="primary" onClick={() => setCreating(true)}>
                {t('goal.new')}
              </Button>
            }
          />
        </Card>
      )}
      <NewGoalDialog open={creating} onClose={() => setCreating(false)} />
      <ContributeDialog goal={contributing} onClose={() => setContributing(null)} />
    </>
  );
}
