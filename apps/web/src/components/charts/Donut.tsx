'use client';

import { categoryColor, donutSegments, getCategory } from '@budgetly/core';
import type { ReactNode } from 'react';
import { useThemeName } from '@/lib/theme';
import styles from './charts.module.css';

export function Donut({
  items,
  size = 180,
  thickness = 22,
  label,
  children,
}: {
  items: { categoryId: string; amount: number }[];
  size?: number;
  thickness?: number;
  /** Accessible summary of the whole chart; the legend next to it carries the detail. */
  label: string;
  children?: ReactNode;
}) {
  const theme = useThemeName();
  const segments = donutSegments(
    items.map((i) => i.amount),
    { size, thickness },
  );
  return (
    <div className={styles.donut} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - thickness / 2}
          fill="none"
          strokeWidth={thickness}
          style={{ stroke: 'var(--color-track)' }}
        />
        {segments.map((s) => (
          <path
            key={items[s.index]!.categoryId}
            d={s.path}
            style={{ fill: categoryColor(theme, getCategory(items[s.index]!.categoryId).color) }}
          />
        ))}
      </svg>
      {children && <div className={styles.donutCenter}>{children}</div>}
    </div>
  );
}
