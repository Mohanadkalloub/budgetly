'use client';

import { formatMonth, formatMonthShort, groupedBars, translate, type MonthTrend } from '@budgetly/core';
import { useMoney, useSettings } from '@/lib/store';
import { useWidth } from '@/lib/useWidth';
import styles from './charts.module.css';

const HEIGHT = 200;
const LABELS = 28;

/** Income vs expense per month, drawn at the container's real width. Mirrors in RTL. */
export function TrendChart({ data }: { data: MonthTrend[] }) {
  const { locale } = useSettings();
  const money = useMoney();
  const [ref, width] = useWidth<HTMLElement>();
  const rtl = locale === 'ar';
  // Arabic compact numbers ("10 ألف US$") need more room than "$10K".
  const axis = rtl ? 86 : 58;
  const plotWidth = Math.max(width - axis, 100);
  const { groups, ticks } = groupedBars(
    data.map((d) => [d.income, d.expense]),
    { width: plotWidth, height: HEIGHT, rtl },
  );
  // The value axis sits on the reading-start side: left in English, right in Arabic.
  const plotX = rtl ? 0 : axis;
  const labelX = rtl ? plotWidth + 10 : axis - 10;

  return (
    <figure className={styles.trend} ref={ref}>
      {/* Coordinates are absolute, so the SVG itself stays LTR and positions are mirrored by hand. */}
      <svg
        width={width}
        height={HEIGHT + LABELS}
        className={styles.trendSvg}
        role="group"
        style={{ direction: 'ltr' }}
      >
        {ticks.map((tick) => (
          <g key={tick.value}>
            <line
              x1={plotX}
              x2={plotX + plotWidth}
              y1={tick.y + 0.5}
              y2={tick.y + 0.5}
              style={{ stroke: 'var(--color-border)' }}
              strokeDasharray={tick.value === 0 ? undefined : '3 4'}
            />
            <text
              x={labelX}
              y={tick.y + 4}
              textAnchor={rtl ? 'start' : 'end'}
              className={styles.axisText}
              style={{ fill: 'var(--color-text-faint)' }}
            >
              {money(tick.value, { compact: true })}
            </text>
          </g>
        ))}
        {groups.map((g, i) => {
          const d = data[i]!;
          return (
            <g
              key={d.month}
              role="img"
              aria-label={translate(locale, 'a11y.trendBar', {
                month: formatMonth(d.month, locale),
                income: money(d.income),
                expense: money(d.expense),
              })}
            >
              {g.bars.map((b, s) => (
                <rect
                  key={s}
                  x={plotX + b.x}
                  y={b.y}
                  width={b.width}
                  height={Math.max(b.height, 0)}
                  rx={Math.min(5, b.width / 2)}
                  style={{ fill: s === 0 ? 'var(--color-income)' : 'var(--color-expense)' }}
                />
              ))}
              <text
                x={plotX + g.center}
                y={HEIGHT + 20}
                textAnchor="middle"
                className={styles.axisText}
                style={{ fill: 'var(--color-text-muted)' }}
              >
                {formatMonthShort(d.month, locale)}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className={styles.legend}>
        <span>
          <i style={{ background: 'var(--color-income)' }} />
          {translate(locale, 'summary.income')}
        </span>
        <span>
          <i style={{ background: 'var(--color-expense)' }} />
          {translate(locale, 'summary.expenses')}
        </span>
      </figcaption>
    </figure>
  );
}
