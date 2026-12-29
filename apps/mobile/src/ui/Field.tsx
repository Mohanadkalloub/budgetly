import type { ComponentProps } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { useIsRtl } from '@/lib/store';
import { Txt } from './primitives';
import { radius, space, useColors } from './theme';

export function Field({
  label,
  error,
  hint,
  big,
  ltr,
  ...input
}: ComponentProps<typeof TextInput> & {
  label: string;
  error?: string;
  hint?: string;
  /** Large centred amount entry. */
  big?: boolean;
  /** Numbers and dates are typed left-to-right even in Arabic. */
  ltr?: boolean;
}) {
  const c = useColors();
  const rtl = useIsRtl();
  return (
    <View style={{ gap: 6 }}>
      <Txt variant="caption" color={c.textMuted} style={{ fontWeight: '700' }}>
        {label}
      </Txt>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.textFaint}
        style={[
          {
            minHeight: big ? 60 : 46,
            paddingHorizontal: space.md,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: error ? c.expense : c.border,
            backgroundColor: c.bg,
            color: c.text,
            fontSize: big ? 28 : 15,
            fontWeight: big ? '800' : '500',
            textAlign: big ? 'center' : ltr || !rtl ? 'left' : 'right',
            writingDirection: ltr ? 'ltr' : rtl ? 'rtl' : 'ltr',
          },
          big && { fontVariant: ['tabular-nums'] },
        ]}
        {...input}
      />
      {error ? (
        <Txt variant="caption" color={c.expense} accessibilityLiveRegion="polite">
          {error}
        </Txt>
      ) : hint ? (
        <Txt variant="caption" color={c.textFaint}>
          {hint}
        </Txt>
      ) : null}
    </View>
  );
}

export const fieldStyles = StyleSheet.create({ row: { flexDirection: 'row', gap: space.md } });
