'use client';

import { categoryColor, getCategory, type BudgetStatus } from '@budgetly/core';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useThemeName } from '@/lib/theme';
import styles from './ui.module.css';

export { styles as ui };

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Button({
  variant = 'secondary',
  size,
  block,
  icon,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: 'small';
  block?: boolean;
  /** Square icon-only button; pass an `aria-label`. */
  icon?: boolean;
}) {
  const cls = [
    styles.button,
    styles[variant],
    size === 'small' && styles.small,
    block && styles.block,
    icon && styles.iconButton,
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return <button type="button" className={cls} {...props} />;
}

export function Card({
  title,
  action,
  children,
  className,
  labelledBy,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}) {
  return (
    <section className={[styles.card, className].filter(Boolean).join(' ')} aria-labelledby={labelledBy}>
      {(title || action) && (
        <header className={styles.cardHeader}>
          {title && (
            <h2 className={styles.cardTitle} id={labelledBy}>
              {title}
            </h2>
          )}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

/** Radio-group semantics: arrow keys are handled by the browser via native radio behaviour emulation. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  full,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
  full?: boolean;
}) {
  const index = options.findIndex((o) => o.value === value);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={[styles.segmented, full && styles.segmentedFull].filter(Boolean).join(' ')}
      onKeyDown={(e) => {
        const forward = e.key === 'ArrowRight' || e.key === 'ArrowDown';
        const back = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
        if (!forward && !back) return;
        e.preventDefault();
        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
        const horizontal = e.key === 'ArrowRight' || e.key === 'ArrowLeft';
        const step = (forward ? 1 : -1) * (rtl && horizontal ? -1 : 1);
        const next = options[(index + step + options.length) % options.length]!;
        onChange(next.value);
        const buttons = e.currentTarget.querySelectorAll('button');
        buttons[options.indexOf(next)]?.focus();
      }}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          className={styles.segment}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? (
        <span className={styles.error} id={`${htmlFor}-error`} role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className={styles.hint}>{hint}</span>
      ) : null}
    </div>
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
  const pct = Math.round(Math.min(Math.max(ratio, 0), 1) * 100);
  return (
    <div
      className={styles.progress}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={label}
    >
      <div className={styles.progressFill} data-status={status} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Badge({ tone, children }: { tone?: string; children: ReactNode }) {
  return (
    <span className={styles.badge} data-tone={tone}>
      {children}
    </span>
  );
}

export function CategoryIcon({ categoryId, size = 40 }: { categoryId: string; size?: number }) {
  const theme = useThemeName();
  const category = getCategory(categoryId);
  const color = categoryColor(theme, category.color);
  return (
    <span
      className={styles.categoryIcon}
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.48, background: `${color}22` }}
    >
      {category.icon}
    </span>
  );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>{title}</p>
      {hint && <p>{hint}</p>}
      {action}
    </div>
  );
}

export function Skeleton({
  width,
  height,
  radius,
}: {
  width?: number | string;
  height: number;
  radius?: number;
}) {
  return <div className={styles.skeleton} style={{ width: width ?? '100%', height, borderRadius: radius }} />;
}
