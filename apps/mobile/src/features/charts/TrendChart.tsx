import { formatMonth, formatMonthShort, groupedBars, translate, type MonthTrend } from '@budgetly/core';
import { useState } from 'react';
import { View } from 'react-native';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { useIsRtl, useMoney, useSettings } from '@/lib/store';
import { Dot, Txt } from '@/ui/primitives';
import { useColors } from '@/ui/theme';

const HEIGHT = 170;
const LABELS = 24;
/** Room above the plot for the top tick's label. */
const TOP = 8;

/** Income vs expense per month; the time axis and value axis mirror in Arabic. */
export function TrendChart({ data }: { data: MonthTrend[] }) {
  const c = useColors();
  const { locale } = useSettings();
  const rtl = useIsRtl();
  const money = useMoney();
  const [width, setWidth] = useState(0);
  const axis = rtl ? 74 : 50;
  const plotWidth = Math.max(width - axis, 60);
  const { groups, ticks } = groupedBars(
    data.map((d) => [d.income, d.expense]),
    { width: plotWidth, height: HEIGHT, rtl },
  );
  const plotX = rtl ? 0 : axis;
  // SVG children aren't accessibility elements on native, so the chart is read as one summary.
  const summary = data
    .map((d) =>
      translate(locale, 'a11y.trendBar', {
        month: formatMonth(d.month, locale),
        income: money(d.income),
        expense: money(d.expense),
      }),
    )
    .join('. ');
  const labelX = rtl ? plotWidth + 8 : axis - 8;

  return (
    <View onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))} style={{ gap: 10 }}>
      {width > 0 && (
        // Coordinates are absolute and mirrored by hand, so the drawing itself stays LTR (matters on web).
        <View accessible accessibilityRole="image" accessibilityLabel={summary} style={{ direction: 'ltr' }}>
          <Svg width={width} height={TOP + HEIGHT + LABELS}>
            <G y={TOP}>
              {ticks.map((t) => (
                <G key={t.value}>
                  <Line
                    x1={plotX}
                    x2={plotX + plotWidth}
                    y1={t.y + 0.5}
                    y2={t.y + 0.5}
                    stroke={c.border}
                    strokeDasharray={t.value ? '3 4' : undefined}
                  />
                  <SvgText
                    x={labelX}
                    y={t.y + 4}
                    fontSize={11}
                    fill={c.textFaint}
                    textAnchor={rtl ? 'start' : 'end'}
                  >
                    {money(t.value, { compact: true })}
                  </SvgText>
                </G>
              ))}
              {groups.map((g, i) => {
                const d = data[i]!;
                return (
                  <G key={d.month}>
                    {g.bars.map((b, s) => (
                      <Rect
                        key={s}
                        x={plotX + b.x}
                        y={b.y}
                        width={b.width}
                        height={Math.max(b.height, 0)}
                        rx={Math.min(4, b.width / 2)}
                        fill={s === 0 ? c.income : c.expense}
                      />
                    ))}
                    <SvgText
                      x={plotX + g.center}
                      y={HEIGHT + 17}
                      fontSize={11}
                      fill={c.textMuted}
                      textAnchor="middle"
                    >
                      {formatMonthShort(d.month, locale)}
                    </SvgText>
                  </G>
                );
              })}
            </G>
          </Svg>
        </View>
      )}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Dot color={c.income} />
          <Txt variant="caption" color={c.textMuted}>
            {translate(locale, 'summary.income')}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Dot color={c.expense} />
          <Txt variant="caption" color={c.textMuted}>
            {translate(locale, 'summary.expenses')}
          </Txt>
        </View>
      </View>
    </View>
  );
}
