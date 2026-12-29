/**
 * Chart geometry as plain numbers and SVG path strings, shared by the web (`<svg>`) and mobile
 * (`react-native-svg`) charts so both draw exactly the same thing.
 */

export interface DonutSegment {
  index: number;
  /** SVG path of the ring slice. */
  path: string;
  startAngle: number;
  endAngle: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

function point(cx: number, cy: number, r: number, angle: number) {
  // Angle 0 is 12 o'clock, clockwise.
  return [round(cx + r * Math.sin(angle)), round(cy - r * Math.cos(angle))] as const;
}

function ringSlice(cx: number, cy: number, outer: number, inner: number, start: number, end: number) {
  const large = end - start > Math.PI ? 1 : 0;
  const [x1, y1] = point(cx, cy, outer, start);
  const [x2, y2] = point(cx, cy, outer, end);
  const [x3, y3] = point(cx, cy, inner, end);
  const [x4, y4] = point(cx, cy, inner, start);
  return `M${x1} ${y1}A${outer} ${outer} 0 ${large} 1 ${x2} ${y2}L${x3} ${y3}A${inner} ${inner} 0 ${large} 0 ${x4} ${y4}Z`;
}

/**
 * Ring slices for `values` (zeros are skipped). A gap of `gap` radians separates slices; a single
 * value draws a full ring (two half arcs, since one SVG arc can't close a circle).
 */
export function donutSegments(
  values: readonly number[],
  { size, thickness, gap = 0.03 }: { size: number; thickness: number; gap?: number },
): DonutSegment[] {
  const cx = size / 2;
  const cy = size / 2;
  const outer = size / 2;
  const inner = outer - thickness;
  const total = values.reduce((a, v) => a + Math.max(v, 0), 0);
  const present = values.map((v, index) => ({ v, index })).filter(({ v }) => v > 0);
  if (!total || !present.length) return [];

  if (present.length === 1) {
    const { index } = present[0]!;
    const path =
      ringSlice(cx, cy, outer, inner, 0, Math.PI).replace(/Z$/, '') +
      ringSlice(cx, cy, outer, inner, Math.PI, Math.PI * 2);
    return [{ index, path, startAngle: 0, endAngle: Math.PI * 2 }];
  }

  const usable = Math.PI * 2 - gap * present.length;
  let angle = 0;
  return present.map(({ v, index }) => {
    const sweep = Math.max((v / total) * usable, 0.001);
    const startAngle = angle + gap / 2;
    const endAngle = startAngle + sweep;
    angle += sweep + gap;
    return { index, path: ringSlice(cx, cy, outer, inner, startAngle, endAngle), startAngle, endAngle };
  });
}

const NICE_STEPS = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

/**
 * Rounds a maximum up to a readable axis top (1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6 or 8 × a power of ten),
 * close enough that bars use most of the plot height.
 */
export function niceMax(value: number): number {
  if (value <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(value)));
  const f = value / exp;
  return NICE_STEPS.find((step) => f <= step + 1e-9)! * exp;
}

export interface Bar {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GroupedBars {
  /** For each group, one bar per series, in series order. */
  groups: { x: number; center: number; bars: Bar[] }[];
  max: number;
  /** Horizontal grid lines, bottom to top, including 0 and `max`. */
  ticks: { value: number; y: number }[];
}

/**
 * Grouped bar layout in a `width × height` plot. `rtl` mirrors the x axis, so time reads right to left
 * in Arabic, the same direction as the text.
 */
export function groupedBars(
  data: readonly (readonly number[])[],
  {
    width,
    height,
    rtl = false,
    tickCount = 4,
  }: { width: number; height: number; rtl?: boolean; tickCount?: number },
): GroupedBars {
  const max = niceMax(Math.max(0, ...data.flat()));
  const groupWidth = data.length ? width / data.length : width;
  const series = Math.max(...data.map((g) => g.length), 1);
  const inner = groupWidth * 0.64;
  const barGap = Math.min(4, inner * 0.08);
  const barWidth = (inner - barGap * (series - 1)) / series;
  const scale = (v: number) => (Math.max(v, 0) / max) * height;

  const groups = data.map((values, i) => {
    const slot = rtl ? data.length - 1 - i : i;
    const x = slot * groupWidth;
    const start = x + (groupWidth - inner) / 2;
    const bars = values.map((v, s) => {
      const order = rtl ? series - 1 - s : s;
      const h = scale(v);
      return {
        x: round(start + order * (barWidth + barGap)),
        y: round(height - h),
        width: round(barWidth),
        height: round(h),
      };
    });
    return { x: round(x), center: round(x + groupWidth / 2), bars };
  });

  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const value = (max / tickCount) * i;
    return { value, y: round(height - (value / max) * height) };
  });
  return { groups, max, ticks };
}
