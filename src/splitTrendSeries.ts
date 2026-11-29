import type { AiFunctionTrend, TrendPoint } from './types';

export interface SplitSeries {
  /** top (up to 6) individual named series, ranked by output count */
  named: AiFunctionTrend[];
  /** merged "other" series; null when there are at most 6 functions */
  other: AiFunctionTrend | null;
}

const MAX_NAMED_SERIES = 6;

/**
 * Split trend series into top-6 named lines and one merged "other" line.
 *
 * Rules (order scope R3 / AC2):
 * - rank functions by total output count (descending); ties broken by name
 *   (ascending) so the selection is deterministic;
 * - the top 6 stay as individual named series;
 * - everything beyond rank 6 is merged into a single series named "other":
 *   per-month outputCount = sum of the dropped rows; per-month adoptionRate =
 *   output-weighted average of the dropped rows (0 when total output is 0);
 * - with at most 6 functions there is no "other" series at all.
 */
export function splitTrendSeries(trends: AiFunctionTrend[]): SplitSeries {
  const sorted = [...trends].sort((a, b) => {
    const totalA = a.monthly.reduce((s, p) => s + p.outputCount, 0);
    const totalB = b.monthly.reduce((s, p) => s + p.outputCount, 0);
    if (totalB !== totalA) return totalB - totalA;
    return a.name.localeCompare(b.name, 'zh-Hans-CN');
  });

  const named = sorted.slice(0, MAX_NAMED_SERIES);
  const dropped = sorted.slice(MAX_NAMED_SERIES);

  if (dropped.length === 0) {
    return { named, other: null };
  }

  // union of all months across ALL series (named + dropped), in first-seen
  // order — the merged "other" line must span the same x-axis as the named
  // lines; months where no dropped series has data contribute output 0
  const months: string[] = [];
  for (const t of sorted) {
    for (const p of t.monthly) {
      if (!months.includes(p.month)) months.push(p.month);
    }
  }

  const monthly: TrendPoint[] = months.map((month) => {
    let outputSum = 0;
    let weightedRateSum = 0;
    for (const t of dropped) {
      const p = t.monthly.find((x) => x.month === month);
      if (!p) continue;
      outputSum += p.outputCount;
      weightedRateSum += p.adoptionRate * p.outputCount;
    }
    return {
      month,
      outputCount: outputSum,
      adoptionRate: outputSum === 0 ? 0 : weightedRateSum / outputSum,
    };
  });

  const other: AiFunctionTrend = {
    id: '__other__',
    name: '其他',
    monthly,
  };

  return { named, other };
}
