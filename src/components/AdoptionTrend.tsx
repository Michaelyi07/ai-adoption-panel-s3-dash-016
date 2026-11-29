import { useMemo } from 'react';
import type { AiFunctionTrend } from '../types';
import { splitTrendSeries } from '../splitTrendSeries';
import { useECharts } from '../useECharts';

interface AdoptionTrendProps {
  trends: AiFunctionTrend[];
  /** interface-returned threshold; drives the reference markLine (AC3) */
  threshold: number;
}

/**
 * Monthly adoption-rate multi-line chart. At most 6 named lines; the excess
 * functions are merged into one "other" series with an end-of-line name label
 * (scope R3 / AC2). The threshold reference line reads its y-position from
 * the interface-returned threshold field — never hardcoded (AC3).
 */
export function AdoptionTrend({ trends, threshold }: AdoptionTrendProps) {
  const split = useMemo(() => splitTrendSeries(trends), [trends]);
  const allSeries: AiFunctionTrend[] = split.other ? [...split.named, split.other] : split.named;

  const options = useMemo(() => {
    const months = collectMonths(allSeries);
    return {
      xAxis: { type: 'category' as const, data: months },
      yAxis: { type: 'value' as const, min: 0, max: 1 },
      legend: { data: allSeries.map((s) => s.name) },
      series: [
        ...allSeries.map((s) => ({
          name: s.name,
          type: 'line' as const,
          data: months.map((m) => {
            const p = s.monthly.find((x) => x.month === m);
            return p ? p.adoptionRate : null;
          }),
          endLabel: { show: true, formatter: '{a}' },
        })),
        {
          name: 'threshold',
          type: 'line' as const,
          markLine: {
            silent: true,
            symbol: 'none',
            label: { formatter: '阈值 {c}' },
            lineStyle: { color: '#f56c6c', type: 'dashed' as const },
            data: [{ yAxis: threshold }],
          },
          data: [],
        },
      ],
    };
  }, [allSeries, threshold]);

  const { containerRef, chartRef } = useECharts(options);

  // test hook: expose the resolved series names + markLine y for assertions
  void chartRef;

  return (
    <div
      ref={containerRef}
      data-testid="adoption-trend"
      data-threshold={threshold}
      data-series-names={allSeries.map((s) => s.name).join(',')}
      className="trend-chart"
    />
  );
}

function collectMonths(series: AiFunctionTrend[]): string[] {
  const months: string[] = [];
  for (const s of series) {
    for (const p of s.monthly) {
      if (!months.includes(p.month)) months.push(p.month);
    }
  }
  return months.sort();
}
