import { describe, expect, it } from 'vitest';
import { donutSegments, groupedBars, niceMax } from './chart';

it.each([
  [0, 1],
  [7, 8],
  [1100, 1200],
  [2300, 2500],
  [4100, 5000],
  [5100, 6000],
  [100, 100],
])('niceMax(%i) = %i', (v, m) => expect(niceMax(v)).toBe(m));

describe('donutSegments', () => {
  it('skips zeros and keeps the original index', () => {
    const s = donutSegments([3, 0, 1], { size: 100, thickness: 10 });
    expect(s.map((x) => x.index)).toEqual([0, 2]);
    expect(s[0]!.endAngle - s[0]!.startAngle).toBeGreaterThan(s[1]!.endAngle - s[1]!.startAngle);
  });
  it('draws a single value as a full ring', () => {
    const [only] = donutSegments([5], { size: 100, thickness: 10 });
    expect(only!.path.match(/A/g)).toHaveLength(4);
  });
  it('is empty with no data', () => expect(donutSegments([0, 0], { size: 100, thickness: 10 })).toEqual([]));
});

describe('groupedBars', () => {
  const data = [
    [100, 50],
    [200, 300],
  ];
  it('scales bars to a nice max inside the plot', () => {
    const { groups, max } = groupedBars(data, { width: 200, height: 100 });
    expect(max).toBe(300);
    expect(groups[1]!.bars[1]).toMatchObject({ height: 100, y: 0 });
  });
  it('mirrors the time axis in RTL', () => {
    const ltr = groupedBars(data, { width: 200, height: 100 });
    const rtl = groupedBars(data, { width: 200, height: 100, rtl: true });
    expect(rtl.groups[0]!.center).toBe(ltr.groups[1]!.center);
  });
});
