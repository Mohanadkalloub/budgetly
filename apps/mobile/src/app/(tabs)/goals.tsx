import { goalProgress, todayIso } from '@budgetly/core';
import { router } from 'expo-router';
import { View } from 'react-native';
import { GoalSummary } from '@/features/shared';
import { useBudget, useT } from '@/lib/store';
import { Button, Card, EmptyState } from '@/ui/primitives';
import { Screen } from '@/ui/Screen';
import { space } from '@/ui/theme';

export default function GoalsScreen() {
  const t = useT();
  const goals = useBudget((s) => s.goals);
  const newGoal = () => router.push('/goal/new');

  return (
    <Screen title={t('goal.title')} fab={false}>
      <Button variant="primary" icon="add" label={t('goal.new')} onPress={newGoal} />
      {goals.length ? (
        goals.map((g) => (
          <Card key={g.id}>
            <GoalSummary goal={g} detailed />
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              {goalProgress(g, todayIso()).status !== 'done' && (
                <Button
                  small
                  variant="primary"
                  label={t('goal.contribute')}
                  onPress={() => router.push({ pathname: '/goal/[id]', params: { id: g.id } })}
                />
              )}
            </View>
          </Card>
        ))
      ) : (
        <Card>
          <EmptyState title={t('empty.goals')} hint={t('empty.goalsHint')} />
        </Card>
      )}
    </Screen>
  );
}
