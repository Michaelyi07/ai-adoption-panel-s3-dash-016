import { useMemo } from 'react';
import type { AiFunctionRow } from '../types';
import { useECharts } from '../useECharts';

interface RejectionReasonChartProps {
  functions: AiFunctionRow[];
}

/**
 * Rejection-reason bar chart: aggregates each function's main rejection
 * reasons into one ranked bar chart (scope R4).
 */
export function RejectionReasonChart({ functions }: RejectionReasonChartProps) {
  const options = useMemo(() => {
    const totals = new Map<string, number>();
    for (const fn of functions) {
      for (const r of fn.mainRejectionReasons) {
        totals.set(r.reason, (totals.get(r.reason) ?? 0) + r.count);
      }
    }
    const ranked = [...totals.entries()].sort((a, b) => b[1] - a[1]);
    return {
      xAxis: { type: 'value' as const, minInterval: 1 },
      yAxis: { type: 'category' as const, data: ranked.map(([reason]) => reason), inverse: true },
      series: [
        {
          name: '驳回次数',
          type: 'bar' as const,
          data: ranked.map(([, count]) => count),
        },
      ],
    };
  }, [functions]);

  const { containerRef } = useECharts(options);

  return (
    <div
      ref={containerRef}
      data-testid="rejection-reason-chart"
      data-reasons={options.yAxis.data.join(',')}
      className="reason-chart"
    />
  );
}
