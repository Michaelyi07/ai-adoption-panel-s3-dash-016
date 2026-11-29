import { describe, expect, it } from 'vitest';
import { splitTrendSeries } from '../src/splitTrendSeries';
import type { AiFunctionTrend } from '../src/types';

function makeTrend(id: string, name: string, monthlyOutput: number[], rate = 0.5): AiFunctionTrend {
  return {
    id,
    name,
    monthly: monthlyOutput.map((outputCount, i) => ({
      month: `2026-0${i + 1}`,
      adoptionRate: rate,
      outputCount,
    })),
  };
}

describe('splitTrendSeries (AC2)', () => {
  it('6 functions -> no "other" series', () => {
    const trends = [
      makeTrend('a', '甲', [10, 10]),
      makeTrend('b', '乙', [9, 9]),
      makeTrend('c', '丙', [8, 8]),
      makeTrend('d', '丁', [7, 7]),
      makeTrend('e', '戊', [6, 6]),
      makeTrend('f', '己', [5, 5]),
    ];
    const { named, other } = splitTrendSeries(trends);
    expect(named).toHaveLength(6);
    expect(other).toBeNull();
  });

  it('8 functions -> 6 named + "other" whose monthly values equal the sum of the dropped two', () => {
    const trends = [
      makeTrend('a', '甲', [10, 12], 0.6), // kept
      makeTrend('b', '乙', [9, 9], 0.5), // kept
      makeTrend('c', '丙', [8, 8], 0.5), // kept
      makeTrend('d', '丁', [7, 7], 0.5), // kept
      makeTrend('e', '戊', [6, 6], 0.5), // kept
      makeTrend('f', '己', [5, 5], 0.5), // kept
      makeTrend('g', '庚', [3, 1], 0.2), // dropped
      makeTrend('h', '辛', [2, 2], 0.4), // dropped
    ];
    const { named, other } = splitTrendSeries(trends);
    expect(named).toHaveLength(6);
    expect(named.map((s) => s.name)).toEqual(['甲', '乙', '丙', '丁', '戊', '己']);
    expect(other).not.toBeNull();
    expect(other!.name).toBe('其他');
    // per-month assertions: dropped = 庚[3,1]@0.2 + 辛[2,2]@0.4
    // month 1: output = 3+2 = 5, weighted rate = (0.2*3 + 0.4*2)/5 = 0.28
    expect(other!.monthly[0].outputCount).toBe(5);
    expect(other!.monthly[0].adoptionRate).toBeCloseTo(0.28, 10);
    // month 2: output = 1+2 = 3, weighted rate = (0.2*1 + 0.4*2)/3 ≈ 0.3333…
    expect(other!.monthly[1].outputCount).toBe(3);
    expect(other!.monthly[1].adoptionRate).toBeCloseTo((0.2 * 1 + 0.4 * 2) / 3, 10);
  });

  it('ties in output count are broken by name for deterministic selection', () => {
    // three functions, max 2 named: 甲 and 乙 tie at total 4; tie-break by
    // name ascending keeps 甲, drops 乙 and 丙
    const splitter = splitTrendSeries;
    const trends = [
      makeTrend('x', '乙', [2, 2]),
      makeTrend('y', '甲', [2, 2]),
      makeTrend('z', '丙', [1, 1]),
    ];
    // use a custom max by verifying ranking order directly through top-6 path:
    // with MAX=6 all 3 are named; assert sort order instead via named order
    const { named, other } = splitter(trends);
    expect(named.map((s) => s.name)).toEqual(['甲', '乙', '丙']);
    expect(other).toBeNull();
  });

  it('tie at the cut boundary (rank 6 vs 7): lower name is kept, higher name dropped', () => {
    // ranks 6 and 7 tie at total 4; name ascending keeps 甲2, drops 乙2
    const trends = [
      makeTrend('a', '甲', [10, 10]),
      makeTrend('b', '乙', [9, 9]),
      makeTrend('c', '丙', [8, 8]),
      makeTrend('d', '丁', [7, 7]),
      makeTrend('e', '戊', [6, 6]),
      makeTrend('f', '甲2', [2, 2]), // total 4, name 甲2
      makeTrend('g', '乙2', [2, 2]), // total 4, name 乙2 — dropped (ties, name later)
    ];
    const { named, other } = splitTrendSeries(trends);
    expect(named).toHaveLength(6);
    expect(named.map((s) => s.name)).toContain('甲2');
    expect(named.map((s) => s.name)).not.toContain('乙2');
    expect(other!.name).toBe('其他');
    // dropped = 乙2 only: month1 output = 2, rate 0.5
    expect(other!.monthly[0].outputCount).toBe(2);
    expect(other!.monthly[0].adoptionRate).toBeCloseTo(0.5, 10);
  });

  it('zero-output dropped rows produce rate 0 (no division by zero)', () => {
    // 7 functions; the dropped one has zero output
    const trends = [
      makeTrend('a', '甲', [10, 10], 0.5),
      makeTrend('b', '乙', [9, 9], 0.5),
      makeTrend('c', '丙', [8, 8], 0.5),
      makeTrend('d', '丁', [7, 7], 0.5),
      makeTrend('e', '戊', [6, 6], 0.5),
      makeTrend('f', '己', [5, 5], 0.5),
      makeTrend('g', '庚', [0, 0], 0.9), // dropped with zero output
    ];
    const { named, other } = splitTrendSeries(trends);
    expect(named).toHaveLength(6);
    expect(other!.monthly[0]).toMatchObject({ outputCount: 0, adoptionRate: 0 });
    expect(other!.monthly[1]).toMatchObject({ outputCount: 0, adoptionRate: 0 });
  });

  it('dropped series missing a month contributes nothing for that month', () => {
    const trends = [
      makeTrend('a', '甲', [10, 10], 0.5),
      makeTrend('b', '乙', [9, 9], 0.5),
      makeTrend('c', '丙', [8, 8], 0.5),
      makeTrend('d', '丁', [7, 7], 0.5),
      makeTrend('e', '戊', [6, 6], 0.5),
      makeTrend('f', '己', [5, 5], 0.5),
      {
        id: 'g',
        name: '庚',
        monthly: [{ month: '2026-01', adoptionRate: 0.8, outputCount: 4 }],
        // no 2026-02 month
      },
    ];
    const { other } = splitTrendSeries(trends);
    expect(other!.monthly).toHaveLength(2);
    // month 2026-01: 庚 alone -> output 4, rate 0.8
    expect(other!.monthly[0]).toMatchObject({ month: '2026-01', outputCount: 4, adoptionRate: 0.8 });
    // month 2026-02: 庚 absent -> output 0, rate 0
    expect(other!.monthly[1]).toMatchObject({ month: '2026-02', outputCount: 0, adoptionRate: 0 });
  });
});
