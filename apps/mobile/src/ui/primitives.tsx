import Ionicons from '@expo/vector-icons/Ionicons';
import { getCategory, type BudgetStatus } from '@budgetly/core';
import type { ComponentProps, ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useIsRtl } from '@/lib/store';
import { createStyles, radius, space, type, useCategoryColor, useColors } from './theme';

type Align = 'start' | 'center' | 'end';

/**
 * Text that follows the app language, not the phone's: the app switches between English and Arabic
 * without a restart, so alignment is set from the language instead of relying on I18nManager.
 */
export function Txt({
  variant = 'body',
  color,
  align = 'start',
  numeric,
  style,
  children,
  ...props
}: ComponentProps<typeof Text> & {
  variant?: keyof typeof type;
  color?: string;
  align?: Align;
  numeric?: boolean;
}) {
  const colors = useColors();
  const rtl = useIsRtl();
  const textAlign = align === 'center' ? 'center' : (align === 'start') !== rtl ? 'left' : 'right';
  return (
    <Text
      style={[
        type[variant],
        { color: color ?? colors.text, textAlign, writingDirection: rtl ? 'rtl' : 'ltr' },
        numeric && type.numeric,
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
}

const useCardStyles = createStyles((c) =>
  StyleSheet.create({
    card: {
      backgroundColor: c.surface,
      borderRadius: radius.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
      padding: space.lg,
      gap: space.md,
    },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  }),
);

export function Card({
  title,
  action,
  children,
  style,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const styles = useCardStyles();
  return (
    <View style={[styles.card, style]}>
      {(title || action) && (
        <View style={styles.header}>
          {title ? (
            <Txt variant="heading" accessibilityRole="header">
              {title}
            </Txt>
          ) : (
            <View />
          )}
          {action}
        </View>
      )}
      {children}
    </View>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

export function Button({
  label,
  onPress,
  variant = 'secondary',
  icon,
  small,
  style,
  testID,
  accessibilityLabel,
}: {
  label?: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: ComponentProps<typeof Ionicons>['name'];
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityLabel?: string;
}) {
  const c = useColors();
  const bg = { primary: c.primary, secondary: c.surface, danger: c.surface, ghost: 'transparent' }[variant];
  const fg = { primary: c.primaryText, secondary: c.text, danger: c.expense, ghost: c.textMuted }[variant];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      testID={testID}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: space.sm,
          minHeight: small ? 34 : 46,
          paddingHorizontal: label ? (small ? space.md : space.lg) : 0,
          width: label ? undefined : small ? 34 : 46,
          borderRadius: radius.md,
          backgroundColor: bg,
          borderWidth: variant === 'secondary' || variant === 'danger' ? StyleSheet.hairlineWidth : 0,
          borderColor: c.border,
          opacity: pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={small ? 16 : 20} color={fg} />}
      {label ? (
        <Txt variant={small ? 'caption' : 'body'} color={fg} style={{ fontWeight: '700' }} align="center">
          {label}
        </Txt>
      ) : null}
    </Pressable>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}) {
  const c = useColors();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={{ flexDirection: 'row', padding: 3, gap: 2, borderRadius: 11, backgroundColor: c.surfaceAlt }}
    >
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(o.value)}
            style={{
              flex: 1,
              paddingVertical: 8,
              paddingHorizontal: 10,
              borderRadius: 8,
              backgroundColor: selected ? c.surface : 'transparent',
            }}
          >
            <Txt
              variant="caption"
              align="center"
              color={selected ? c.text : c.textMuted}
              style={{ fontWeight: '700' }}
            >
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ProgressBar({
  ratio,
  status,
  label,
}: {
  ratio: number;
  status?: BudgetStatus;
  label: string;
}) {
  const c = useColors();
  const pct = Math.round(Math.min(Math.max(ratio, 0), 1) * 100);
  const color = status === 'over' ? c.expense : status === 'warning' ? c.warning : c.primary;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: pct }}
      style={{
        height: 8,
        borderRadius: 999,
        backgroundColor: c.track,
        overflow: 'hidden',
        flexDirection: 'row',
      }}
    >
      <View style={{ width: `${pct}%`, backgroundColor: color, borderRadius: 999 }} />
    </View>
  );
}

export function Badge({ tone, label }: { tone?: 'ok' | 'warning' | 'over'; label: string }) {
  const c = useColors();
  const [bg, fg] =
    tone === 'ok'
      ? [c.incomeSoft, c.income]
      : tone === 'warning'
        ? [c.warningSoft, c.warning]
        : tone === 'over'
          ? [c.expenseSoft, c.expense]
          : [c.surfaceAlt, c.textMuted];
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 999,
        backgroundColor: bg,
      }}
    >
      <Txt variant="caption" color={fg} style={{ fontSize: 12, fontWeight: '700' }}>
        {label}
      </Txt>
    </View>
  );
}

export function CategoryIcon({ categoryId, size = 40 }: { categoryId: string; size?: number }) {
  const category = getCategory(categoryId);
  const color = useCategoryColor(category.color);
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        backgroundColor: `${color}26`,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontSize: size * 0.48 }}>{category.icon}</Text>
    </View>
  );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ alignItems: 'center', gap: 6, paddingVertical: space.xl }}>
      <Txt variant="heading" align="center">
        {title}
      </Txt>
      {hint && (
        <Txt variant="caption" align="center" color={c.textMuted}>
          {hint}
        </Txt>
      )}
      {action && <View style={{ marginTop: space.sm }}>{action}</View>}
    </View>
  );
}

export function Dot({ color, style }: { color: string; style?: StyleProp<TextStyle> }) {
  return (
    <View
      style={[
        { width: 9, height: 9, borderRadius: 3, backgroundColor: color },
        style as StyleProp<ViewStyle>,
      ]}
    />
  );
}
