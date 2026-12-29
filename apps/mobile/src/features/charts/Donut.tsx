import { categoryColor, donutSegments, getCategory } from '@budgetly/core';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useColors, useThemeName } from '@/ui/theme';

/** Same geometry as the web donut (from core), drawn with react-native-svg. */
export function Donut({
  items,
  size = 170,
  thickness = 20,
  label,
  children,
}: {
  items: { categoryId: string; amount: number }[];
  size?: number;
  thickness?: number;
  label: string;
  children?: ReactNode;
}) {
  const theme = useThemeName();
  const c = useColors();
  const segments = donutSegments(
    items.map((i) => i.amount),
    { size, thickness },
  );
  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
    >
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - thickness / 2}
          stroke={c.track}
          strokeWidth={thickness}
          fill="none"
        />
        {segments.map((s) => (
          <Path
            key={items[s.index]!.categoryId}
            d={s.path}
            fill={categoryColor(theme, getCategory(items[s.index]!.categoryId).color)}
          />
        ))}
      </Svg>
      {children && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            alignItems: 'center',
            justifyContent: 'center',
            padding: thickness + 8,
          }}
        >
          {children}
        </View>
      )}
    </View>
  );
}
